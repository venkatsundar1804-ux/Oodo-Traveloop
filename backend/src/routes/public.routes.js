import { Router } from "express";
import { copyPublicTrip, getPublicTrip } from "../controllers/public-trip.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.get("/trips/:shareToken", asyncHandler(getPublicTrip));
router.post("/trips/:shareToken/copy", authenticate, asyncHandler(copyPublicTrip));

export default router;
