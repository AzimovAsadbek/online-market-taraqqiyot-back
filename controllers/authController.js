import * as authService from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";

const authMeta = (req) => ({
  ip: req.ip,
  userAgent: req.get("user-agent") || "unknown",
});

const getRefreshToken = (req) =>
  req.body?.refreshToken ||
  req.get("x-refresh-token") ||
  req.headers.authorization?.replace(/^Bearer\s+/i, "");

const authResponse = (res, statusCode, message, result) => {
  return sendOk(res, {
    status: statusCode,
    message,
    data: {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: result.user,
    },
  });
};

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.validatedBody, authMeta(req));
  return authResponse(res, 201, "Registration successful.", result);
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.validatedBody, authMeta(req));
  return authResponse(res, 200, "Login successful.", result);
});

export const refresh = asyncHandler(async (req, res) => {
  const result = authService.rotateRefreshToken(
    req.validatedBody.refreshToken,
    authMeta(req),
  );

  return sendOk(res, {
    message: "Token refreshed successfully.",
    data: {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const result = authService.logout(getRefreshToken(req));

  return sendOk(res, {
    message: "Logout successful.",
    data: result,
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = authService.getCurrentUser(req.user.id);

  return sendOk(res, {
    data: { user },
  });
});
