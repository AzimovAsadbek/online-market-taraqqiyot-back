import { db, getTimestamp } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";
import {
  findCategory,
  paginate,
  parseId,
  slugify,
  toCategoryDto,
  toProductDto,
} from "../utils/storeHelpers.js";

const ensureUniqueCategory = (payload, currentId = null) => {
  const slug = payload.slug || slugify(payload.name);
  const exists = db.categories.find(
    (category) => category.slug === slug && category.id !== currentId,
  );

  if (exists) {
    throw new AppError(409, "CATEGORY_ALREADY_EXISTS", "Category already exists.");
  }

  return slug;
};

export const listCategories = asyncHandler(async (req, res) => {
  return sendOk(res, {
    data: db.categories.map(toCategoryDto),
  });
});

export const getCategory = asyncHandler(async (req, res) => {
  const categoryId = parseId(req.params.id, "Category id");
  const category = findCategory(categoryId);

  if (!category) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found.");
  }

  return sendOk(res, {
    data: toCategoryDto(category),
  });
});

export const listCategoryProducts = asyncHandler(async (req, res) => {
  const categoryId = parseId(req.params.id, "Category id");
  const category = findCategory(categoryId);

  if (!category) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found.");
  }

  const products = db.products
    .filter((product) => product.categoryId === categoryId && product.isActive)
    .map((product) => toProductDto(product, req.user?.id));
  const result = paginate(products, req.query);

  return sendOk(res, {
    data: result.data,
    meta: result.meta,
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const slug = ensureUniqueCategory(req.validatedBody);
  const category = {
    id: db.getNextCategoryId(),
    name: req.validatedBody.name,
    slug,
    icon: req.validatedBody.icon || "folder",
    createdAt: getTimestamp(),
    updatedAt: null,
  };

  db.categories.push(category);

  return sendOk(res, {
    status: 201,
    message: "Category created.",
    data: toCategoryDto(category),
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const categoryId = parseId(req.params.id, "Category id");
  const category = findCategory(categoryId);

  if (!category) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found.");
  }

  const nextPayload = { ...category, ...req.validatedBody };
  const slug = ensureUniqueCategory(nextPayload, category.id);
  Object.assign(category, req.validatedBody, {
    slug,
    updatedAt: getTimestamp(),
  });

  db.products
    .filter((product) => product.categoryId === category.id)
    .forEach((product) => {
      product.categoryName = category.name;
      product.updatedAt = getTimestamp();
    });

  return sendOk(res, {
    message: "Category updated.",
    data: toCategoryDto(category),
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const categoryId = parseId(req.params.id, "Category id");
  const categoryIndex = db.categories.findIndex(
    (category) => category.id === categoryId,
  );

  if (categoryIndex === -1) {
    throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found.");
  }

  const hasProducts = db.products.some(
    (product) => product.categoryId === categoryId && product.isActive,
  );
  if (hasProducts) {
    throw new AppError(
      409,
      "CATEGORY_HAS_PRODUCTS",
      "Category has active products.",
    );
  }

  const [deletedCategory] = db.categories.splice(categoryIndex, 1);

  return sendOk(res, {
    message: "Category deleted.",
    data: toCategoryDto(deletedCategory),
  });
});
