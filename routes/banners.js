import express from "express";
import { listBanners } from "../controllers/bannersController.js";

const router = express.Router();

router.get("/", listBanners);

export default router;
