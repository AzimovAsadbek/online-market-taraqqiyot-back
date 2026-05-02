import { config } from "../config/config.js";
import { AppError } from "../utils/AppError.js";
import { toErrorMap } from "../utils/respond.js";

const statusToCode = (statusCode) => {
  if (statusCode === 400) return "BAD_REQUEST";
  if (statusCode === 401) return "UNAUTHORIZED";
  if (statusCode === 403) return "FORBIDDEN";
  if (statusCode === 404) return "NOT_FOUND";
  if (statusCode === 409) return "CONFLICT";
  if (statusCode === 429) return "RATE_LIMITED";
  return "INTERNAL_SERVER_ERROR";
};

export const notFound = (req, res, next) => {
  next(new AppError(404, "ROUTE_NOT_FOUND", "API endpoint not found."));
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let error = err;
  if (err?.type === "entity.parse.failed") {
    error = new AppError(400, "INVALID_JSON", "Request body is not valid JSON.");
  }

  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational || statusCode < 500;
  const response = {
    ok: false,
    message: isOperational ? error.message : "Internal server error.",
    code: error.code || statusToCode(statusCode),
    requestId: req.id,
  };

  const errors = toErrorMap(error.details);
  if (errors) {
    response.errors = errors;
  }

  if (!config.isProduction && error.stack) {
    response.stack = error.stack;
  }

  if (!isOperational) {
    console.error(error);
  }

  return res.status(statusCode).json(response);
};
