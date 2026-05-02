import express from "express";
import {
  addLike,
  checkProductLike,
  listMyLikes,
  removeLike,
  toggleLike,
} from "../controllers/likesController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticate, authorize("admin", "user"));

/**
 * @openapi
 * /api/likes/my-likes:
 *   get:
 *     summary: List current user's liked products
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liked product list.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.get("/my-likes", listMyLikes);

/**
 * @openapi
 * /api/likes/check/{productId}:
 *   get:
 *     summary: Check whether current user liked a product
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Product like state.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LikeStateResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.get("/check/:productId", checkProductLike);

/**
 * @openapi
 * /api/likes/like/{productId}:
 *   post:
 *     summary: Toggle product like
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Product like toggled.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LikeStateResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.post("/like/:productId", toggleLike);

/**
 * @openapi
 * /api/likes/add/{productId}:
 *   post:
 *     summary: Add product to likes
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Product liked.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LikeStateResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.post("/add/:productId", addLike);

/**
 * @openapi
 * /api/likes/remove/{productId}:
 *   post:
 *     summary: Remove product from likes
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ProductIdParam'
 *     responses:
 *       200:
 *         description: Product unliked.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LikeStateResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.post("/remove/:productId", removeLike);

export default router;
