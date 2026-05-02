const asString = (value) => (typeof value === "string" ? value.trim() : "");

const toInteger = (value) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : null;
};

const toBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (["true", "1", "yes"].includes(value.toLowerCase())) return true;
    if (["false", "0", "no"].includes(value.toLowerCase())) return false;
  }
  return null;
};

const isAbsoluteUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch (error) {
    return false;
  }
};

const getAlias = (body, canonical, legacy) =>
  body[canonical] !== undefined ? body[canonical] : body[legacy];

const addString = (errors, value, field, raw, options = {}) => {
  if (raw === undefined || raw === null || raw === "") {
    if (options.required) {
      errors.push({ field, message: `${field} is required.` });
    }
    return;
  }

  const cleaned = asString(raw);
  if (cleaned.length < (options.min || 1)) {
    errors.push({ field, message: `${field} is too short.` });
    return;
  }

  if (options.max && cleaned.length > options.max) {
    errors.push({ field, message: `${field} is too long.` });
    return;
  }

  if (options.url && !isAbsoluteUrl(cleaned)) {
    errors.push({ field, message: `${field} must be an absolute URL.` });
    return;
  }

  value[field] = cleaned;
};

const addInteger = (errors, value, field, raw, options = {}) => {
  if (raw === undefined || raw === null || raw === "") {
    if (options.required) {
      errors.push({ field, message: `${field} is required.` });
    }
    return;
  }

  const parsed = toInteger(raw);
  if (parsed === null) {
    errors.push({ field, message: `${field} must be an integer.` });
    return;
  }

  if (options.min !== undefined && parsed < options.min) {
    errors.push({ field, message: `${field} must be at least ${options.min}.` });
    return;
  }

  value[field] = parsed;
};

const validateProduct = (body, partial = false) => {
  const errors = [];
  const value = {};

  addString(errors, value, "name", body.name, {
    required: !partial,
    min: 2,
    max: 120,
  });
  addString(errors, value, "description", getAlias(body, "description", "decs"), {
    max: 1000,
  });
  addString(errors, value, "imageUrl", getAlias(body, "imageUrl", "img"), {
    max: 1000,
    url: true,
  });
  addString(
    errors,
    value,
    "categoryName",
    getAlias(body, "categoryName", "categoryname"),
    { max: 80 },
  );

  addInteger(errors, value, "price", body.price, {
    required: !partial,
    min: 1,
  });
  addInteger(errors, value, "stock", getAlias(body, "stock", "sanoq"), {
    min: 0,
  });
  addInteger(errors, value, "categoryId", body.categoryId, {
    min: 1,
  });

  if (body.images !== undefined) {
    if (!Array.isArray(body.images)) {
      errors.push({ field: "images", message: "images must be an array." });
    } else {
      const images = body.images.map(asString).filter(Boolean);
      const invalid = images.find((image) => !isAbsoluteUrl(image));
      if (invalid) {
        errors.push({
          field: "images",
          message: "images must contain absolute URLs.",
        });
      } else {
        value.images = images;
      }
    }
  }

  if (body.isActive !== undefined) {
    const parsed = toBoolean(body.isActive);
    if (parsed === null) {
      errors.push({ field: "isActive", message: "isActive must be boolean." });
    } else {
      value.isActive = parsed;
    }
  }

  if (
    !partial &&
    value.categoryId === undefined &&
    value.categoryName === undefined
  ) {
    errors.push({
      field: "categoryId",
      message: "categoryId or categoryName is required.",
    });
  }

  if (partial && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({
      field: "body",
      message: "At least one updatable product field is required.",
    });
  }

  return { value, errors };
};

export const validateCreateProductBody = (body) => validateProduct(body, false);
export const validateUpdateProductBody = (body) => validateProduct(body, true);
