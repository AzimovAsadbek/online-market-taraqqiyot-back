import { db } from "../models/db.js";
import { AppError } from "./AppError.js";

export const parseId = (id, resource = "id") => {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(400, "INVALID_ID", `${resource} must be a positive integer.`);
  }
  return parsed;
};

export const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const paginate = (items, query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const requestedLimit = Number.parseInt(query.limit, 10) || 12;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const total = items.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
};

export const findCategory = (categoryId) =>
  db.categories.find((category) => category.id === Number(categoryId));

export const findProduct = (productId, { includeInactive = false } = {}) =>
  db.products.find(
    (product) =>
      product.id === Number(productId) && (includeInactive || product.isActive),
  );

export const productCountForCategory = (categoryId) =>
  db.products.filter(
    (product) => product.categoryId === Number(categoryId) && product.isActive,
  ).length;

export const toCategoryDto = (category) => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  icon: category.icon,
  productCount: productCountForCategory(category.id),
});

export const toProductDto = (product, userId = null) => {
  const likedProductIds = userId ? db.ensureFavorites(userId) : [];

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    imageUrl: product.imageUrl,
    images: product.images,
    categoryId: product.categoryId,
    categoryName: product.categoryName,
    isLiked: likedProductIds.includes(product.id),
    isActive: product.isActive,
    createdAt: product.createdAt,
  };
};

export const toCartProductDto = (product) => ({
  id: product.id,
  name: product.name,
  imageUrl: product.imageUrl,
  categoryName: product.categoryName,
  stock: product.stock,
});

export const getDeliveryFee = (subtotal) => {
  if (
    db.settings.freeDeliveryFrom > 0 &&
    subtotal >= db.settings.freeDeliveryFrom
  ) {
    return 0;
  }

  return db.settings.deliveryFee;
};

export const toCartDto = (userId) => {
  const items = db
    .ensureCart(userId)
    .map((item) => {
      const product = findProduct(item.productId, { includeInactive: true });
      if (!product) return null;

      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
        lineTotal: product.price * item.quantity,
        product: toCartProductDto(product),
      };
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryFee = items.length > 0 ? getDeliveryFee(subtotal) : 0;

  return {
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
  };
};
