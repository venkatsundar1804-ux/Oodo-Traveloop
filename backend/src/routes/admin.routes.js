import { Router } from "express";
import { getAdminAnalytics } from "../controllers/admin.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.use(authenticate);
router.get("/analytics", asyncHandler(getAdminAnalytics));

export default router;
