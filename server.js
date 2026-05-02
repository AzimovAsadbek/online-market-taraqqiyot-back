import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { config } from "./config/config.js";
import { swaggerSpec } from "./docs/swagger.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { requestId } from "./middleware/requestId.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import bannersRoutes from "./routes/banners.js";
import cartRoutes from "./routes/cart.js";
import categoriesRoutes from "./routes/categories.js";
import favoritesRoutes from "./routes/favorites.js";
import likesRoutes from "./routes/likes.js";
import ordersRoutes from "./routes/orders.js";
import productRoutes from "./routes/products.js";
import settingsRoutes from "./routes/settings.js";
import { AppError } from "./utils/AppError.js";

const app = express();

if (config.trustProxy) {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (
      config.cors.origins.includes("*") ||
      config.cors.origins.includes(origin)
    ) {
      return callback(null, true);
    }

    return callback(
      new AppError(403, "CORS_ORIGIN_DENIED", "Origin is not allowed by CORS."),
    );
  },
  credentials: config.cors.credentials,
};

app.use(requestId);
app.use(
  helmet({
    contentSecurityPolicy: config.swagger.enabled ? false : undefined,
  }),
);

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(apiLimiter);

if (config.swagger.enabled) {
  app.get("/api/docs.json", (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json(swaggerSpec);
  });
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      swaggerOptions: {
        docExpansion: "none",
        operationsSorter: "alpha",
        tagsSorter: "alpha",
      },
    }),
  );
}

app.get("/api/health", (req, res) => {
  res.status(200).json({
    ok: true,
    message: "Success",
    data: {
      status: "OK",
      environment: config.nodeEnv,
      uptime: process.uptime(),
      docs: config.swagger.enabled ? "/api-docs" : null,
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/products", productRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/banners", bannersRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/likes", likesRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Server is running on http://localhost:${config.port}`);
  if (config.swagger.enabled) {
    console.log(`Swagger docs: http://localhost:${config.port}/api-docs`);
  }
});
