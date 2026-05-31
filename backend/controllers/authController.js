import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import {
  Alert, Defect, Dependency, HealthAnalysis, Issue, Milestone, Risk, Sprint, StatusReport, UploadedFile
} from "../models/ProjectArtifacts.js";
import { authPayload, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const refreshCookieName = "pha_refresh_token";

function cookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

function issueAuth(res, user, status = 200) {
  const payload = authPayload(user);
  res.cookie(refreshCookieName, payload.refreshToken, cookieOptions());
  return res.status(status).json({ token: payload.token, user: sanitize(user) });
}

function clearRefreshCookie(res) {
  res.clearCookie(refreshCookieName, { ...cookieOptions(), maxAge: undefined });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({ name, email, password, role });
  issueAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  issueAuth(res, user);
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[refreshCookieName];
  if (!token) return res.status(401).json({ message: "Refresh token required" });

  try {
    const decoded = verifyRefreshToken(token);
    if (decoded.type !== "refresh") return res.status(401).json({ message: "Invalid refresh token" });
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "Invalid refresh token user" });
    res.cookie(refreshCookieName, signRefreshToken(user), cookieOptions());
    res.json({ token: signAccessToken(user), user: sanitize(user) });
  } catch {
    clearRefreshCookie(res);
    res.status(401).json({ message: "Invalid or expired refresh token" });
  }
});

export const logout = (req, res) => {
  clearRefreshCookie(res);
  res.json({ message: "Logged out" });
};
export const me = (req, res) => res.json({ user: req.user });

export const updateMe = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (email) {
    const exists = await User.findOne({ email, _id: { $ne: req.user._id } });
    if (exists) return res.status(409).json({ message: "Email already registered" });
    updates.email = email;
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  issueAuth(res, user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Current password and new password are required" });
  }
  const user = await User.findById(req.user._id).select("+password");
  if (!user || !(await user.matchPassword(currentPassword))) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: "Password changed" });
});

export const deleteMe = asyncHandler(async (req, res) => {
  const projects = await Project.find({ owner: req.user._id }).select("_id");
  const projectIds = projects.map((project) => project._id);
  if (projectIds.length) {
    await Promise.all([
      Milestone.deleteMany({ projectId: { $in: projectIds } }),
      Sprint.deleteMany({ projectId: { $in: projectIds } }),
      Risk.deleteMany({ projectId: { $in: projectIds } }),
      Issue.deleteMany({ projectId: { $in: projectIds } }),
      Dependency.deleteMany({ projectId: { $in: projectIds } }),
      Defect.deleteMany({ projectId: { $in: projectIds } }),
      StatusReport.deleteMany({ projectId: { $in: projectIds } }),
      HealthAnalysis.deleteMany({ projectId: { $in: projectIds } }),
      Alert.deleteMany({ projectId: { $in: projectIds } }),
      UploadedFile.deleteMany({ projectId: { $in: projectIds } }),
      Project.deleteMany({ _id: { $in: projectIds } })
    ]);
  }
  await User.findByIdAndDelete(req.user._id);
  clearRefreshCookie(res);
  res.json({ message: "Account deleted" });
});

function sanitize(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}
