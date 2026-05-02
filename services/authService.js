import bcrypt from "bcryptjs";
import { config } from "../config/config.js";
import { db } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import {
  createAccessToken,
  createRefreshToken,
  hashToken,
  verifyRefreshToken,
} from "../utils/tokens.js";

const dummyPasswordHash =
  "$2a$12$C6UzMDM.H6dfI/f/IKcEeO6SgWWcqG4pd9N90xJqg6tW0Q9Q.Z7kS";

const publicUser = (user) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  phoneNumber: user.phoneNumber,
  role: user.role,
  createdAt: user.createdAt,
});

const storeRefreshToken = (user, refreshToken, meta) =>
  db.addRefreshToken({
    jti: refreshToken.jti,
    tokenHash: hashToken(refreshToken.token),
    userId: user.id,
    familyId: refreshToken.familyId,
    expiresAt: refreshToken.expiresAt,
    userAgent: meta.userAgent,
    ip: meta.ip,
  });

const issueTokenPair = (user, meta, options = {}) => {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user, {
    familyId: options.familyId,
  });

  storeRefreshToken(user, refreshToken, meta);

  return {
    accessToken,
    refreshToken: refreshToken.token,
    user: publicUser(user),
  };
};

export const register = async (payload, meta) => {
  if (
    db.findUserByPhoneNumber(payload.phoneNumber) ||
    (payload.email && db.findUserByEmail(payload.email)) ||
    (payload.username && db.findUserByUsername(payload.username))
  ) {
    throw new AppError(
      409,
      "USER_ALREADY_EXISTS",
      "User already exists.",
    );
  }

  let role = payload.role || "user";
  if (role === "admin" && !config.auth.allowAdminRegistration) {
    throw new AppError(
      403,
      "ADMIN_REGISTRATION_DISABLED",
      "Admin registration is disabled.",
    );
  }

  const passwordHash = await bcrypt.hash(
    payload.password,
    config.auth.bcryptSaltRounds,
  );
  const user = db.createUser({
    firstName: payload.firstName,
    lastName: payload.lastName || "",
    phoneNumber: payload.phoneNumber,
    username: payload.username,
    email: payload.email,
    passwordHash,
    role,
  });

  return issueTokenPair(user, meta);
};

export const login = async (payload, meta) => {
  const user = payload.phoneNumber
    ? db.findUserByPhoneNumber(payload.phoneNumber)
    : db.findUserByEmail(payload.email);
  const hashToCompare = user?.passwordHash || dummyPasswordHash;
  const passwordMatches = await bcrypt.compare(payload.password, hashToCompare);

  if (!user || !user.isActive || !passwordMatches) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Phone number or password is incorrect.",
    );
  }

  user.lastLoginAt = new Date().toISOString();
  return issueTokenPair(user, meta);
};

export const rotateRefreshToken = (rawRefreshToken, meta) => {
  if (!rawRefreshToken) {
    throw new AppError(401, "REFRESH_TOKEN_MISSING", "Refresh token missing.");
  }

  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken, { ignoreExpiration: true });
  } catch (error) {
    throw new AppError(401, "REFRESH_TOKEN_INVALID", "Refresh token invalid.");
  }

  if (payload.type !== "refresh" || !payload.jti) {
    throw new AppError(401, "REFRESH_TOKEN_INVALID", "Refresh token invalid.");
  }

  const record = db.findRefreshTokenByJti(payload.jti);
  const incomingHash = hashToken(rawRefreshToken);

  if (!record || record.tokenHash !== incomingHash) {
    throw new AppError(401, "REFRESH_TOKEN_INVALID", "Refresh token invalid.");
  }

  if (record.revokedAt) {
    db.markRefreshTokenReuse(record.jti);
    db.revokeRefreshTokenFamily(
      record.userId,
      record.familyId,
      "reuse_detected",
    );
    throw new AppError(
      401,
      "REFRESH_TOKEN_REUSE_DETECTED",
      "Refresh token reuse detected. Session family revoked.",
    );
  }

  if (payload.exp && payload.exp * 1000 <= Date.now()) {
    db.revokeRefreshToken(record.jti, "expired");
    throw new AppError(401, "REFRESH_TOKEN_EXPIRED", "Refresh token expired.");
  }

  const user = db.findUserById(record.userId);
  if (!user || !user.isActive) {
    db.revokeRefreshTokenFamily(record.userId, record.familyId, "user_invalid");
    throw new AppError(401, "USER_NOT_ACTIVE", "User is not active.");
  }

  const rotated = issueTokenPair(user, meta, { familyId: record.familyId });
  const newRefreshPayload = verifyRefreshToken(rotated.refreshToken, {
    ignoreExpiration: true,
  });
  db.revokeRefreshToken(record.jti, "rotated", newRefreshPayload.jti);

  return rotated;
};

export const logout = (rawRefreshToken) => {
  if (!rawRefreshToken) return { revoked: false };

  try {
    const payload = verifyRefreshToken(rawRefreshToken, {
      ignoreExpiration: true,
    });
    const record = db.findRefreshTokenByJti(payload.jti);

    if (record && record.tokenHash === hashToken(rawRefreshToken)) {
      db.revokeRefreshToken(record.jti, "logout");
      return { revoked: true };
    }
  } catch (error) {
    return { revoked: false };
  }

  return { revoked: false };
};

export const getCurrentUser = (userId) => {
  const user = db.findUserById(userId);

  if (!user || !user.isActive) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found.");
  }

  return publicUser(user);
};
