import { db } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/tokens.js";

const getBearerToken = (req) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token;
};

export const authenticate = (req, res, next) => {
  try {
    const token = getBearerToken(req);
    if (!token) {
      throw new AppError(401, "ACCESS_TOKEN_MISSING", "Access token missing.");
    }

    const payload = verifyAccessToken(token);
    if (payload.type !== "access") {
      throw new AppError(401, "ACCESS_TOKEN_INVALID", "Access token invalid.");
    }

    const user = db.findUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError(401, "USER_NOT_ACTIVE", "User is not active.");
    }

    req.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      role: user.role,
    };
    req.userId = user.id;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    return next(
      new AppError(401, "ACCESS_TOKEN_INVALID", "Access token invalid."),
    );
  }
};

export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(
        new AppError(401, "ACCESS_TOKEN_MISSING", "Access token missing."),
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          "INSUFFICIENT_ROLE",
          "You do not have permission to access this resource.",
        ),
      );
    }

    return next();
  };

export const verifyToken = authenticate;
