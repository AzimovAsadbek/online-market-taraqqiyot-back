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

export const listFavorites = asyncHandler(async (req, res) => {
  const favoriteIds = db.ensureFavorites(req.user.id);
  const products = db.products
    .filter((product) => product.isActive && favoriteIds.includes(product.id))
    .map((product) => toProductDto(product, req.user.id));

  return sendOk(res, {
    data: products,
  });
});

export const addFavorite = asyncHandler(async (req, res) => {
  const productId = req.validatedBody.productId;
  ensureProductExists(productId);

  const favorites = db.ensureFavorites(req.user.id);
  if (!favorites.includes(productId)) {
    favorites.push(productId);
  }

  return sendOk(res, {
    status: 201,
    message: "Product added to favorites.",
    data: { productId, isLiked: true },
  });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.productId, "Product id");
  ensureProductExists(productId);

  db.favorites[req.user.id] = db
    .ensureFavorites(req.user.id)
    .filter((id) => id !== productId);

  return sendOk(res, {
    message: "Product removed from favorites.",
    data: { productId, isLiked: false },
  });
});
