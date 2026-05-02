import express from "express";
import {
  createProduct,
  deleteProduct,
  getProduct,
  listFeaturedProducts,
  listProducts,
  updateProduct,
} from "../controllers/productsController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  validateCreateProductBody,
  validateUpdateProductBody,
} from "../validators/productValidators.js";

const router = express.Router();

router.get("/featured", listFeaturedProducts);
router.get("/", listProducts);
router.get("/:id", getProduct);

// Legacy admin write routes kept for existing clients. Prefer /api/admin/products.
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateBody(validateCreateProductBody),
  createProduct,
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateBody(validateUpdateProductBody),
  updateProduct,
);
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validateBody(validateUpdateProductBody),
  updateProduct,
);
router.delete("/:id", authenticate, authorize("admin"), deleteProduct);

export default router;
