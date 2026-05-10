import { Router } from "express";
import {
  addTripExpense,
  createTrip,
  deleteTrip,
  getTrip,
  getTripBudget,
  getTripItinerary,
  listTrips,
  updateTripBudget,
  updateTripItinerary,
  updateTrip
} from "../controllers/trip.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import noteRoutes from "./note.routes.js";
import { uploadCoverImage } from "../middlewares/upload.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.use(authenticate);
router.get("/", asyncHandler(listTrips));
router.post("/", uploadCoverImage, asyncHandler(createTrip));
router.use("/:tripId/notes", noteRoutes);
router.get("/:tripId/budget", asyncHandler(getTripBudget));
router.put("/:tripId/budget", asyncHandler(updateTripBudget));
router.post("/:tripId/expenses", asyncHandler(addTripExpense));
router.get("/:tripId/itinerary", asyncHandler(getTripItinerary));
router.put("/:tripId/itinerary", asyncHandler(updateTripItinerary));
router.put("/:tripId", uploadCoverImage, asyncHandler(updateTrip));
router.delete("/:tripId", asyncHandler(deleteTrip));
router.get("/:tripId", asyncHandler(getTrip));

export default router;
