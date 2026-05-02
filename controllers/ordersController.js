import { db, getTimestamp } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";
import {
  findProduct,
  paginate,
  parseId,
  toCartDto,
} from "../utils/storeHelpers.js";

const orderStatuses = ["new", "confirmed", "delivering", "delivered", "cancelled"];

const orderNumber = (id) => `ORD-${String(id).padStart(4, "0")}`;

const customerName = (user) =>
  [user.firstName, user.lastName].filter(Boolean).join(" ").trim();

const canAccessOrder = (user, order) =>
  user.role === "admin" || order.userId === user.id;

const getOrderOrThrow = (orderId) => {
  const order = db.orders.find((item) => item.id === orderId);
  if (!order) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
  }
  return order;
};

export const createOrder = asyncHandler(async (req, res) => {
  const user = db.findUserById(req.user.id);
  const cart = toCartDto(req.user.id);

  if (cart.items.length === 0) {
    throw new AppError(400, "CART_EMPTY", "Cart must not be empty.");
  }

  cart.items.forEach((item) => {
    const product = findProduct(item.productId);
    if (!product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }
    if (product.stock < item.quantity) {
      throw new AppError(
        400,
        "INSUFFICIENT_STOCK",
        "Quantity must not exceed product stock.",
      );
    }
  });

  const id = db.getNextOrderId();
  const items = cart.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    price: item.price,
    lineTotal: item.lineTotal,
    product: item.product,
  }));

  items.forEach((item) => {
    const product = findProduct(item.productId);
    product.stock -= item.quantity;
    product.soldCount = (product.soldCount || 0) + item.quantity;
    product.updatedAt = getTimestamp();
  });

  const order = {
    id,
    orderNumber: orderNumber(id),
    userId: req.user.id,
    customerName: customerName(user),
    phoneNumber: user.phoneNumber,
    address: req.validatedBody.address,
    paymentMethod: req.validatedBody.paymentMethod,
    status: "new",
    items,
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    total: cart.total,
    createdAt: getTimestamp(),
    updatedAt: null,
  };

  db.orders.push(order);
  db.carts[req.user.id] = [];

  return sendOk(res, {
    status: 201,
    message: "Order created.",
    data: order,
  });
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const orders = db.orders
    .filter((order) => order.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const result = paginate(orders, req.query);

  return sendOk(res, {
    data: result.data,
    meta: result.meta,
  });
});

export const getOrder = asyncHandler(async (req, res) => {
  const orderId = parseId(req.params.id, "Order id");
  const order = getOrderOrThrow(orderId);

  if (!canAccessOrder(req.user, order)) {
    throw new AppError(
      403,
      "ORDER_ACCESS_DENIED",
      "You do not have permission to access this order.",
    );
  }

  return sendOk(res, {
    data: order,
  });
});

export const listAdminOrders = asyncHandler(async (req, res) => {
  const status = String(req.query.status || "").trim().toLowerCase();
  if (status && !orderStatuses.includes(status)) {
    throw new AppError(400, "INVALID_STATUS", "Invalid order status.");
  }

  const orders = db.orders
    .filter((order) => !status || order.status === status)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const result = paginate(orders, req.query);

  return sendOk(res, {
    data: result.data,
    meta: result.meta,
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const orderId = parseId(req.params.id, "Order id");
  const order = getOrderOrThrow(orderId);

  order.status = req.validatedBody.status;
  order.updatedAt = getTimestamp();

  return sendOk(res, {
    message: "Order status updated.",
    data: order,
  });
});
