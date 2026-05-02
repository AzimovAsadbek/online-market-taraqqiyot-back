import { db } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";
import { findProduct, parseId, toProductDto } from "../utils/storeHelpers.js";

const ensureProductExists = (productId) => {
  const product = findProduct(productId);
  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }
  return product;
};

export const listMyLikes = asyncHandler(async (req, res) => {
  const likedProductIds = db.ensureFavorites(req.user.id);
  const likedProducts = db.products
    .filter((product) => product.isActive && likedProductIds.includes(product.id))
    .map((product) => toProductDto(product, req.user.id));

  return sendOk(res, {
    data: likedProducts,
  });
});

export const checkProductLike = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.productId, "Product id");
  ensureProductExists(productId);

  const likedProductIds = db.ensureFavorites(req.user.id);

  return sendOk(res, {
    data: { isLiked: likedProductIds.includes(productId) },
  });
});

export const toggleLike = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.productId, "Product id");
  ensureProductExists(productId);

  const likedProductIds = db.ensureFavorites(req.user.id);
  const alreadyLiked = likedProductIds.includes(productId);

  if (alreadyLiked) {
    db.favorites[req.user.id] = likedProductIds.filter((id) => id !== productId);
  } else {
    likedProductIds.push(productId);
  }

  return sendOk(res, {
    message: alreadyLiked ? "Like removed." : "Like added.",
    data: { liked: !alreadyLiked, isLiked: !alreadyLiked },
  });
});

export const addLike = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.productId, "Product id");
  ensureProductExists(productId);

  const likedProductIds = db.ensureFavorites(req.user.id);
  if (!likedProductIds.includes(productId)) {
    likedProductIds.push(productId);
  }

  return sendOk(res, {
    message: "Product added to likes.",
    data: { liked: true, isLiked: true },
  });
});

export const removeLike = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.productId, "Product id");
  ensureProductExists(productId);

  db.favorites[req.user.id] = db
    .ensureFavorites(req.user.id)
    .filter((id) => id !== productId);

  return sendOk(res, {
    message: "Product removed from likes.",
    data: { liked: false, isLiked: false },
  });
});
