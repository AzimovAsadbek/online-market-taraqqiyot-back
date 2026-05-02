import { db, getTimestamp } from "../models/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";

const publicSettings = () => ({
  shopName: db.settings.shopName,
  deliveryFee: db.settings.deliveryFee,
  freeDeliveryFrom: db.settings.freeDeliveryFrom,
  supportPhone: db.settings.supportPhone,
});

export const getPublicSettings = asyncHandler(async (req, res) => {
  return sendOk(res, {
    data: publicSettings(),
  });
});

export const getAdminSettings = asyncHandler(async (req, res) => {
  return sendOk(res, {
    data: db.settings,
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  Object.assign(db.settings, req.validatedBody, {
    updatedAt: getTimestamp(),
  });

  return sendOk(res, {
    message: "Settings updated.",
    data: db.settings,
  });
});
