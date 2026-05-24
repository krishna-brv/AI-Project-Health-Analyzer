import { User } from "../models/User.js";
import { signToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ token: signToken(user), user: sanitize(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json({ token: signToken(user), user: sanitize(user) });
});

export const logout = (req, res) => res.json({ message: "Logged out on client" });
export const me = (req, res) => res.json({ user: req.user });

function sanitize(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}
