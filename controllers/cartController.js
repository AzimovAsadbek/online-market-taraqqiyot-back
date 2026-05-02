import { db, getTimestamp } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";
import { findProduct, parseId, toCartDto } from "../utils/storeHelpers.js";

const ensureProductCanBeAdded = (productId, quantity) => {
  const product = findProduct(productId);

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  if (product.stock < quantity) {
    throw new AppError(
      400,
      "INSUFFICIENT_STOCK",
      "Quantity must not exceed product stock.",
    );
  }

  return product;
};

export const getCart = asyncHandler(async (req, res) => {
  return sendOk(res, {
    data: toCartDto(req.user.id),
  });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.validatedBody;
  const cart = db.ensureCart(req.user.id);
  const existingItem = cart.find((item) => item.productId === productId);
  const nextQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  ensureProductCanBeAdded(productId, nextQuantity);

  if (existingItem) {
    existingItem.quantity = nextQuantity;
    existingItem.updatedAt = getTimestamp();
  } else {
    cart.push({
      id: db.getNextCartItemId(),
      productId,
      quantity,
      createdAt: getTimestamp(),
      updatedAt: null,
    });
  }

  return sendOk(res, {
    status: 201,
    message: "Product added to cart.",
    data: toCartDto(req.user.id),
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const itemId = parseId(req.params.itemId, "Cart item id");
  const cart = db.ensureCart(req.user.id);
  const item = cart.find((cartItem) => cartItem.id === itemId);

  if (!item) {
    throw new AppError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
  }

  ensureProductCanBeAdded(item.productId, req.validatedBody.quantity);
  item.quantity = req.validatedBody.quantity;
  item.updatedAt = getTimestamp();

  return sendOk(res, {
    message: "Cart item updated.",
    data: toCartDto(req.user.id),
  });
});

export const deleteCartItem = asyncHandler(async (req, res) => {
  const itemId = parseId(req.params.itemId, "Cart item id");
  const cart = db.ensureCart(req.user.id);
  const index = cart.findIndex((item) => item.id === itemId);

  if (index === -1) {
    throw new AppError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
  }

  const [deletedItem] = cart.splice(index, 1);

  return sendOk(res, {
    message: "Cart item deleted.",
    data: {
      deletedItemId: deletedItem.id,
      cart: toCartDto(req.user.id),
    },
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  db.carts[req.user.id] = [];

  return sendOk(res, {
    message: "Cart cleared.",
    data: toCartDto(req.user.id),
  });
});
