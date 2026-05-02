import { db } from "../models/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";

const statusLabels = {
  new: "Yangi",
  confirmed: "Tasdiqlangan",
  delivering: "Yetkazilmoqda",
  delivered: "Yetkazilgan",
  cancelled: "Bekor qilingan",
};

const revenueOrders = () =>
  db.orders.filter((order) => order.status !== "cancelled");

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const data = {
    totalProducts: db.products.filter((product) => product.isActive).length,
    totalOrders: db.orders.length,
    newOrders: db.orders.filter((order) => order.status === "new").length,
    totalRevenue: revenueOrders().reduce((sum, order) => sum + order.total, 0),
  };

  return sendOk(res, { data });
});

export const getOrderStatusChart = asyncHandler(async (req, res) => {
  const data = Object.entries(statusLabels).map(([status, label]) => ({
    label,
    value: db.orders.filter((order) => order.status === status).length,
  }));

  return sendOk(res, { data });
});

export const getCategorySalesChart = asyncHandler(async (req, res) => {
  const salesByCategory = new Map();

  revenueOrders().forEach((order) => {
    order.items.forEach((item) => {
      const current = salesByCategory.get(item.product.categoryName) || 0;
      salesByCategory.set(item.product.categoryName, current + item.quantity);
    });
  });

  const data = db.categories.map((category) => ({
    categoryName: category.name,
    sold: salesByCategory.get(category.name) || 0,
  }));

  return sendOk(res, { data });
});

export const getRecentOrders = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 20);
  const data = db.orders
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);

  return sendOk(res, { data });
});
