import express from "express";
import {
  createBanner,
  deleteBanner,
  listAdminBanners,
  updateBanner,
} from "../controllers/bannersController.js";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "../controllers/categoriesController.js";
import {
  getCategorySalesChart,
  getDashboardSummary,
  getOrderStatusChart,
  getRecentOrders,
} from "../controllers/dashboardController.js";
import {
  listAdminOrders,
  updateOrderStatus,
} from "../controllers/ordersController.js";
import {
  createProduct,
  deleteProduct,
  listAdminProducts,
  updateProduct,
} from "../controllers/productsController.js";
import {
  getAdminSettings,
  updateSettings,
} from "../controllers/settingsController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  validateCreateProductBody,
  validateUpdateProductBody,
} from "../validators/productValidators.js";
import {
  validateCreateBannerBody,
  validateCreateCategoryBody,
  validateUpdateBannerBody,
  validateUpdateCategoryBody,
  validateUpdateOrderStatusBody,
  validateUpdateSettingsBody,
} from "../validators/storeValidators.js";

const router = express.Router();

router.use(authenticate, authorize("admin"));

router.get("/dashboard/summary", getDashboardSummary);
router.get("/dashboard/order-status", getOrderStatusChart);
router.get("/dashboard/category-sales", getCategorySalesChart);
router.get("/dashboard/recent-orders", getRecentOrders);

router.get("/products", listAdminProducts);
router.post("/products", validateBody(validateCreateProductBody), createProduct);
router.patch(
  "/products/:id",
  validateBody(validateUpdateProductBody),
  updateProduct,
);
router.delete("/products/:id", deleteProduct);

router.post(
  "/categories",
  validateBody(validateCreateCategoryBody),
  createCategory,
);
router.patch(
  "/categories/:id",
  validateBody(validateUpdateCategoryBody),
  updateCategory,
);
router.delete("/categories/:id", deleteCategory);

router.get("/orders", listAdminOrders);
router.patch(
  "/orders/:id/status",
  validateBody(validateUpdateOrderStatusBody),
  updateOrderStatus,
);

router.get("/banners", listAdminBanners);
router.post("/banners", validateBody(validateCreateBannerBody), createBanner);
router.patch(
  "/banners/:id",
  validateBody(validateUpdateBannerBody),
  updateBanner,
);
router.delete("/banners/:id", deleteBanner);

router.get("/settings", getAdminSettings);
router.patch("/settings", validateBody(validateUpdateSettingsBody), updateSettings);

export default router;
