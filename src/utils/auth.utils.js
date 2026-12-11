import config from "../config/config.js";
import jwt from "jsonwebtoken";

export function createAccessToken(user) {
  const accessToken = jwt.sign(
    {
      id: user._id || user.userId || user.id,
      role: user.role,
    },
    config.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" },
  );

  return accessToken;
}

export function readAccessToken(accessToken) {
  return jwt.verify(accessToken, config.ACCESS_TOKEN_SECRET);
}

export function createRefreshToken(user) {
  const refreshToken = jwt.sign(
    {
      id: user._id || user.userId || user.id,
      role: user.role,
    },
    config.REFRESH_TOKEN_SECRET,
    { expiresIn: "7d" },
  );

  return refreshToken;
}

export function readRefreshToken(refreshToken) {
  return jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
}
