import crypto from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import { dateFromNow } from "./duration.js";

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const createAccessToken = (user) =>
  jwt.sign(
    {
      sub: String(user.id),
      userId: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
      type: "access",
    },
    config.auth.accessSecret,
    {
      expiresIn: config.auth.accessExpiresIn,
      jwtid: crypto.randomUUID(),
    },
  );

export const createRefreshToken = (user, options = {}) => {
  const jti = crypto.randomUUID();
  const familyId = options.familyId || crypto.randomUUID();

  const token = jwt.sign(
    {
      sub: String(user.id),
      userId: user.id,
      role: user.role,
      familyId,
      type: "refresh",
    },
    config.auth.refreshSecret,
    {
      expiresIn: config.auth.refreshExpiresIn,
      jwtid: jti,
    },
  );

  return {
    token,
    jti,
    familyId,
    expiresAt: dateFromNow(config.auth.refreshExpiresIn),
  };
};

export const verifyAccessToken = (token) =>
  jwt.verify(token, config.auth.accessSecret);

export const verifyRefreshToken = (token, options = {}) =>
  jwt.verify(token, config.auth.refreshSecret, {
    ignoreExpiration: Boolean(options.ignoreExpiration),
  });
