import { AppError } from "../utils/AppError.js";

export const validateBody = (validator) => (req, res, next) => {
  const result = validator(req.body || {});

  if (result.errors.length > 0) {
    return next(
      new AppError(
        400,
        "VALIDATION_ERROR",
        "Request validation failed.",
        result.errors,
      ),
    );
  }

  req.validatedBody = result.value;
  return next();
};
