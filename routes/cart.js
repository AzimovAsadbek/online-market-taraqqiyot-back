import express from "express";
import {
  addCartItem,
  clearCart,
  deleteCartItem,
  getCart,
  updateCartItem,
} from "../controllers/cartController.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  validateAddCartItemBody,
  validateUpdateCartItemBody,
} from "../validators/storeValidators.js";

const router = express.Router();

router.use(authenticate);

router.get("/", getCart);
router.post("/items", validateBody(validateAddCartItemBody), addCartItem);
router.patch("/items/:itemId", validateBody(validateUpdateCartItemBody), updateCartItem);
router.delete("/items/:itemId", deleteCartItem);
router.delete("/", clearCart);

export default router;
