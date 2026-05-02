import express from "express";
import {
  getCategory,
  listCategories,
  listCategoryProducts,
} from "../controllers/categoriesController.js";

const router = express.Router();

router.get("/", listCategories);
router.get("/:id/products", listCategoryProducts);
router.get("/:id", getCategory);

export default router;
