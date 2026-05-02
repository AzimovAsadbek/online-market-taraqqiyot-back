import express from "express";
import {
  createOrder,
  getOrder,
  listMyOrders,
} from "../controllers/ordersController.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { validateCreateOrderBody } from "../validators/storeValidators.js";

const router = express.Router();

router.use(authenticate);

router.post("/", validateBody(validateCreateOrderBody), createOrder);
router.get("/my", listMyOrders);
router.get("/:id", getOrder);

export default router;
