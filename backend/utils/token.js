import jwt from "jsonwebtoken";

const accessSecret = () => process.env.JWT_SECRET || "dev-secret-change-me";
const refreshSecret = () => process.env.JWT_REFRESH_SECRET || `${accessSecret()}-refresh`;

export function signAccessToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    accessSecret(),
    { expiresIn: process.env.ACCESS_TOKEN_TTL || "15m" }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    { id: user._id, type: "refresh" },
    refreshSecret(),
    { expiresIn: process.env.REFRESH_TOKEN_TTL || "7d" }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, accessSecret());
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, refreshSecret());
}

export function authPayload(user) {
  return {
    token: signAccessToken(user),
    refreshToken: signRefreshToken(user)
  };
}
