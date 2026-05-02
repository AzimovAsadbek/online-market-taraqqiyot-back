import { db, getTimestamp } from "../models/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOk } from "../utils/respond.js";
import { parseId } from "../utils/storeHelpers.js";

export const listBanners = asyncHandler(async (req, res) => {
  return sendOk(res, {
    data: db.banners.filter((banner) => banner.isActive),
  });
});

export const listAdminBanners = asyncHandler(async (req, res) => {
  return sendOk(res, {
    data: db.banners,
  });
});

export const createBanner = asyncHandler(async (req, res) => {
  const banner = {
    id: db.getNextBannerId(),
    brandName: req.validatedBody.brandName,
    title: req.validatedBody.title,
    description: req.validatedBody.description || "",
    imageUrl: req.validatedBody.imageUrl,
    isActive: req.validatedBody.isActive ?? true,
    createdAt: getTimestamp(),
    updatedAt: null,
  };

  db.banners.push(banner);

  return sendOk(res, {
    status: 201,
    message: "Banner created.",
    data: banner,
  });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const bannerId = parseId(req.params.id, "Banner id");
  const banner = db.banners.find((item) => item.id === bannerId);

  if (!banner) {
    throw new AppError(404, "BANNER_NOT_FOUND", "Banner not found.");
  }

  Object.assign(banner, req.validatedBody, {
    updatedAt: getTimestamp(),
  });

  return sendOk(res, {
    message: "Banner updated.",
    data: banner,
  });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const bannerId = parseId(req.params.id, "Banner id");
  const bannerIndex = db.banners.findIndex((item) => item.id === bannerId);

  if (bannerIndex === -1) {
    throw new AppError(404, "BANNER_NOT_FOUND", "Banner not found.");
  }

  const [deletedBanner] = db.banners.splice(bannerIndex, 1);

  return sendOk(res, {
    message: "Banner deleted.",
    data: deletedBanner,
  });
});
