import express from "express";
import {
  addFavorite,
  listFavorites,
  removeFavorite,
} from "../controllers/favoritesController.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { validateFavoriteBody } from "../validators/storeValidators.js";

const router = express.Router();

router.use(authenticate);

router.get("/", listFavorites);
router.post("/", validateBody(validateFavoriteBody), addFavorite);
router.delete("/:productId", removeFavorite);

export default router;
