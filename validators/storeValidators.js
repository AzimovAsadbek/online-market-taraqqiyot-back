const phoneRegex = /^\+998\d{9}$/;
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const orderStatuses = ["new", "confirmed", "delivering", "delivered", "cancelled"];
const paymentMethods = ["cash", "card"];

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

const requireInteger = (body, field, options = {}) => {
  const errors = [];
  const parsed = toInteger(body[field]);

  if (parsed === null) {
    errors.push({ field, message: `${field} must be an integer.` });
  } else if (options.min !== undefined && parsed < options.min) {
    errors.push({ field, message: `${field} must be at least ${options.min}.` });
  } else if (options.max !== undefined && parsed > options.max) {
    errors.push({ field, message: `${field} must be at most ${options.max}.` });
  }

  return { value: parsed, errors };
};

export const validateFavoriteBody = (body) => {
  const result = requireInteger(body, "productId", { min: 1 });
  return {
    value: { productId: result.value },
    errors: result.errors,
  };
};

export const validateAddCartItemBody = (body) => {
  const product = requireInteger(body, "productId", { min: 1 });
  const quantity = requireInteger(body, "quantity", { min: 1 });
  return {
    value: {
      productId: product.value,
      quantity: quantity.value,
    },
    errors: [...product.errors, ...quantity.errors],
  };
};

export const validateUpdateCartItemBody = (body) => {
  const quantity = requireInteger(body, "quantity", { min: 1 });
  return {
    value: { quantity: quantity.value },
    errors: quantity.errors,
  };
};

export const validateCreateOrderBody = (body) => {
  const errors = [];
  const value = {
    address: asString(body.address),
    paymentMethod: asString(body.paymentMethod).toLowerCase(),
  };

  if (value.address.length < 5 || value.address.length > 250) {
    errors.push({
      field: "address",
      message: "Address must be 5-250 characters.",
    });
  }

  if (!paymentMethods.includes(value.paymentMethod)) {
    errors.push({
      field: "paymentMethod",
      message: "paymentMethod must be cash or card.",
    });
  }

  return { value, errors };
};

export const validateUpdateOrderStatusBody = (body) => {
  const status = asString(body.status).toLowerCase();
  return {
    value: { status },
    errors: orderStatuses.includes(status)
      ? []
      : [
          {
            field: "status",
            message:
              "status must be new, confirmed, delivering, delivered or cancelled.",
          },
        ],
  };
};

const validateCategory = (body, partial = false) => {
  const errors = [];
  const value = {};
  const name = asString(body.name);
  const slug = asString(body.slug);
  const icon = asString(body.icon);

  if (!name) {
    if (!partial) errors.push({ field: "name", message: "name is required." });
  } else if (name.length < 2 || name.length > 80) {
    errors.push({ field: "name", message: "name must be 2-80 characters." });
  } else {
    value.name = name;
  }

  if (slug) {
    if (!slugRegex.test(slug)) {
      errors.push({
        field: "slug",
        message: "slug must contain lowercase letters, numbers and hyphens.",
      });
    } else {
      value.slug = slug;
    }
  }

  if (icon) {
    if (icon.length > 40) {
      errors.push({ field: "icon", message: "icon is too long." });
    } else {
      value.icon = icon;
    }
  }

  if (partial && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({
      field: "body",
      message: "At least one updatable category field is required.",
    });
  }

  return { value, errors };
};

export const validateCreateCategoryBody = (body) => validateCategory(body, false);
export const validateUpdateCategoryBody = (body) => validateCategory(body, true);

const validateBanner = (body, partial = false) => {
  const errors = [];
  const value = {};

  const strings = [
    ["brandName", 2, 80],
    ["title", 2, 120],
    ["description", 0, 300],
  ];

  strings.forEach(([field, min, max]) => {
    const text = asString(body[field]);
    if (!text) {
      if (!partial && min > 0) {
        errors.push({ field, message: `${field} is required.` });
      }
      return;
    }
    if (text.length < min || text.length > max) {
      errors.push({
        field,
        message: `${field} must be ${min}-${max} characters.`,
      });
    } else {
      value[field] = text;
    }
  });

  const imageUrl = asString(body.imageUrl);
  if (!imageUrl) {
    if (!partial) {
      errors.push({ field: "imageUrl", message: "imageUrl is required." });
    }
  } else if (!isAbsoluteUrl(imageUrl)) {
    errors.push({
      field: "imageUrl",
      message: "imageUrl must be an absolute URL.",
    });
  } else {
    value.imageUrl = imageUrl;
  }

  if (body.isActive !== undefined) {
    const isActive = toBoolean(body.isActive);
    if (isActive === null) {
      errors.push({ field: "isActive", message: "isActive must be boolean." });
    } else {
      value.isActive = isActive;
    }
  }

  if (partial && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({
      field: "body",
      message: "At least one updatable banner field is required.",
    });
  }

  return { value, errors };
};

export const validateCreateBannerBody = (body) => validateBanner(body, false);
export const validateUpdateBannerBody = (body) => validateBanner(body, true);

export const validateUpdateSettingsBody = (body) => {
  const errors = [];
  const value = {};

  const shopName = asString(body.shopName);
  if (body.shopName !== undefined) {
    if (shopName.length < 2 || shopName.length > 80) {
      errors.push({
        field: "shopName",
        message: "shopName must be 2-80 characters.",
      });
    } else {
      value.shopName = shopName;
    }
  }

  ["deliveryFee", "freeDeliveryFrom"].forEach((field) => {
    if (body[field] === undefined) return;
    const parsed = toInteger(body[field]);
    if (parsed === null || parsed < 0) {
      errors.push({
        field,
        message: `${field} must be a non-negative integer.`,
      });
    } else {
      value[field] = parsed;
    }
  });

  if (body.supportPhone !== undefined) {
    const supportPhone = asString(body.supportPhone);
    if (!phoneRegex.test(supportPhone)) {
      errors.push({
        field: "supportPhone",
        message: "supportPhone must be in +998901234567 format.",
      });
    } else {
      value.supportPhone = supportPhone;
    }
  }

  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({
      field: "body",
      message: "At least one settings field is required.",
    });
  }

  return { value, errors };
};
