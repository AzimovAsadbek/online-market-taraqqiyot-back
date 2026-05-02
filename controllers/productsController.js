import { db, getTimestamp } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";
import {
  findCategory,
  findProduct,
  paginate,
  parseId,
  slugify,
  toProductDto,
} from "../utils/storeHelpers.js";

const parseQueryInteger = (value, field, { min = 0 } = {}) => {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < min) {
    throw new AppError(400, "INVALID_QUERY", `${field} must be an integer.`);
  }

  return parsed;
};

const findOrCreateCategoryByName = (categoryName) => {
  const existing = db.categories.find(
    (category) => category.name.toLowerCase() === categoryName.toLowerCase(),
  );
  if (existing) return existing;

  const baseSlug = slugify(categoryName) || `category-${db.getNextCategoryId()}`;
  let slug = baseSlug;
  let suffix = 2;
  while (db.categories.some((category) => category.slug === slug)) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const category = {
    id: db.getNextCategoryId(),
    name: categoryName,
    slug,
    icon: "folder",
    createdAt: getTimestamp(),
    updatedAt: null,
  };

  db.categories.push(category);
  return category;
};

const resolveCategory = (payload, currentProduct = null) => {
  if (payload.categoryId !== undefined) {
    const category = findCategory(payload.categoryId);
    if (!category) {
      throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found.");
    }
    return category;
  }

  if (payload.categoryName !== undefined) {
    return findOrCreateCategoryByName(payload.categoryName);
  }

  if (currentProduct) {
    return findCategory(currentProduct.categoryId);
  }

  throw new AppError(400, "CATEGORY_REQUIRED", "Category is required.");
};

const productImages = (payload, currentProduct = null) => {
  if (payload.images !== undefined) {
    return payload.images;
  }
  if (payload.imageUrl !== undefined) {
    return payload.imageUrl ? [payload.imageUrl] : [];
  }
  return currentProduct?.images || [];
};

const applyProductPayload = (product, payload, category) => {
  const images = productImages(payload, product);

  Object.assign(product, {
    ...payload,
    categoryId: category.id,
    categoryName: category.name,
    images,
    imageUrl:
      payload.imageUrl !== undefined
        ? payload.imageUrl
        : images[0] || product.imageUrl || "",
    updatedAt: getTimestamp(),
  });

  delete product.categoryNameInput;
  return product;
};

const sortProducts = (products, sort = "newest") => {
  const sorted = [...products];

  if (sort === "price_asc") {
    return sorted.sort((a, b) => a.price - b.price);
  }
  if (sort === "price_desc") {
    return sorted.sort((a, b) => b.price - a.price);
  }
  if (sort === "popular") {
    return sorted.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
  }

  return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

const queryProducts = (query, { includeInactive = false } = {}) => {
  const search = String(query.search || "").trim().toLowerCase();
  const categoryId = parseQueryInteger(query.categoryId, "categoryId", {
    min: 1,
  });
  const minPrice = parseQueryInteger(query.minPrice, "minPrice", { min: 0 });
  const maxPrice = parseQueryInteger(query.maxPrice, "maxPrice", { min: 0 });

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    throw new AppError(
      400,
      "INVALID_PRICE_RANGE",
      "minPrice must not be greater than maxPrice.",
    );
  }

  const filtered = db.products.filter((product) => {
    if (!includeInactive && !product.isActive) return false;
    if (categoryId && product.categoryId !== categoryId) return false;
    if (minPrice !== null && product.price < minPrice) return false;
    if (maxPrice !== null && product.price > maxPrice) return false;
    if (!search) return true;

    return [product.name, product.description, product.categoryName]
      .join(" ")
      .toLowerCase()
      .includes(search);
  });

  return sortProducts(filtered, query.sort);
};

export const listProducts = asyncHandler(async (req, res) => {
  const products = queryProducts(req.query).map((product) =>
    toProductDto(product, req.user?.id),
  );
  const result = paginate(products, req.query);

  return sendOk(res, {
    data: result.data,
    meta: result.meta,
  });
});

export const listFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = parseQueryInteger(req.query.limit, "limit", { min: 1 }) || 8;
  const products = sortProducts(
    db.products.filter((product) => product.isActive),
    "popular",
  )
    .slice(0, Math.min(limit, 24))
    .map((product) => toProductDto(product, req.user?.id));

  return sendOk(res, {
    data: products,
  });
});

export const listAdminProducts = asyncHandler(async (req, res) => {
  const products = queryProducts(req.query, { includeInactive: true }).map(
    (product) => toProductDto(product, req.user?.id),
  );
  const result = paginate(products, req.query);

  return sendOk(res, {
    data: result.data,
    meta: result.meta,
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.id, "Product id");
  const product = findProduct(productId);

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  return sendOk(res, {
    data: toProductDto(product, req.user?.id),
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const category = resolveCategory(req.validatedBody);
  const images = productImages(req.validatedBody);
  const imageUrl = req.validatedBody.imageUrl || images[0] || "";
  const product = {
    id: db.getNextProductId(),
    name: req.validatedBody.name,
    description: req.validatedBody.description || "",
    price: req.validatedBody.price,
    stock: req.validatedBody.stock ?? 0,
    imageUrl,
    images: images.length ? images : imageUrl ? [imageUrl] : [],
    categoryId: category.id,
    categoryName: category.name,
    isActive: req.validatedBody.isActive ?? true,
    soldCount: 0,
    createdAt: getTimestamp(),
    updatedAt: null,
  };

  db.products.push(product);

  return sendOk(res, {
    status: 201,
    message: "Product created.",
    data: toProductDto(product, req.user?.id),
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.id, "Product id");
  const product = findProduct(productId, { includeInactive: true });

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  const category = resolveCategory(req.validatedBody, product);
  applyProductPayload(product, req.validatedBody, category);

  return sendOk(res, {
    message: "Product updated.",
    data: toProductDto(product, req.user?.id),
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const productId = parseId(req.params.id, "Product id");
  const product = findProduct(productId, { includeInactive: true });

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  }

  product.isActive = false;
  product.updatedAt = getTimestamp();

  return sendOk(res, {
    message: "Product deactivated.",
    data: toProductDto(product, req.user?.id),
  });
});
