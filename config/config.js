import dotenv from "dotenv";

dotenv.config();

const parseBoolean = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
};

const parseNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseOrigins = (value) => {
  if (!value) {
    return ["http://localhost:3000", "http://localhost:5173"];
  }

  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";
const legacyJwtSecret = process.env.JWT_SECRET;

const accessSecret =
  process.env.JWT_ACCESS_SECRET ||
  legacyJwtSecret ||
  "dev_access_secret_change_me_32_chars";
const refreshSecret =
  process.env.JWT_REFRESH_SECRET ||
  legacyJwtSecret ||
  "dev_refresh_secret_change_me_32_chars";
const corsOrigins = parseOrigins(process.env.CORS_ORIGIN);

if (isProduction) {
  const insecureSecrets = [accessSecret, refreshSecret].some(
    (secret) => !secret || secret.length < 32 || secret.includes("change_me"),
  );

  if (insecureSecrets) {
    throw new Error(
      "Production requires JWT_ACCESS_SECRET and JWT_REFRESH_SECRET with at least 32 characters.",
    );
  }

  if (corsOrigins.includes("*")) {
    throw new Error("Production CORS_ORIGIN must not be '*'.");
  }
}

export const config = {
  port: parseNumber(process.env.PORT, 3000),
  nodeEnv,
  isProduction,
  trustProxy: parseBoolean(process.env.TRUST_PROXY, isProduction),
  cors: {
    origins: corsOrigins,
    credentials: parseBoolean(process.env.CORS_CREDENTIALS, false),
  },
  auth: {
    accessSecret,
    refreshSecret,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "7d",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "1d",
    bcryptSaltRounds: parseNumber(process.env.BCRYPT_SALT_ROUNDS, 12),
    allowAdminRegistration: parseBoolean(
      process.env.ALLOW_ADMIN_REGISTRATION,
      false,
    ),
  },
  rateLimit: {
    apiWindowMs: parseNumber(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    apiMax: parseNumber(process.env.RATE_LIMIT_MAX, 300),
    authWindowMs: parseNumber(
      process.env.AUTH_RATE_LIMIT_WINDOW_MS,
      15 * 60 * 1000,
    ),
    authMax: parseNumber(process.env.AUTH_RATE_LIMIT_MAX, 10),
    refreshWindowMs: parseNumber(
      process.env.REFRESH_RATE_LIMIT_WINDOW_MS,
      15 * 60 * 1000,
    ),
    refreshMax: parseNumber(process.env.REFRESH_RATE_LIMIT_MAX, 30),
  },
  swagger: {
    enabled: parseBoolean(process.env.SWAGGER_ENABLED, true),
  },
};
