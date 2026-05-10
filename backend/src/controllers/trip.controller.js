import { StatusCodes } from "http-status-codes";
import {
  addTripExpenseForUser,
  createTripForUser,
  deleteTripForUser,
  getTripByIdForUser,
  getTripBudgetForUser,
  getTripItineraryBuilderForUser,
  listTripsByUser,
  updateTripBudgetForUser,
  updateTripItineraryBuilderForUser,
  updateTripForUser
} from "../services/trip.service.js";

export const listTrips = async (req, res) => {
  const trips = await listTripsByUser(req.user.sub);
  res.status(StatusCodes.OK).json(trips);
};

export const createTrip = async (req, res) => {
  const trip = await createTripForUser(req.user.sub, {
    ...req.body,
    coverImageUrl: req.file ? `/uploads/${req.file.filename}` : undefined
  });
  res.status(StatusCodes.CREATED).json(trip);
};

export const getTrip = async (req, res) => {
  const trip = await getTripByIdForUser(req.params.tripId, req.user.sub);
  res.status(StatusCodes.OK).json(trip);
};

export const getTripItinerary = async (req, res) => {
  const result = await getTripItineraryBuilderForUser(req.params.tripId, req.user.sub);
  res.status(StatusCodes.OK).json(result);
};

export const getTripBudget = async (req, res) => {
  const result = await getTripBudgetForUser(req.params.tripId, req.user.sub);
  res.status(StatusCodes.OK).json(result);
};

export const updateTrip = async (req, res) => {
  const currentTrip = await getTripByIdForUser(req.params.tripId, req.user.sub);
  const trip = await updateTripForUser(req.params.tripId, req.user.sub, {
    ...req.body,
    coverImageUrl: req.file ? `/uploads/${req.file.filename}` : currentTrip.coverImageUrl
  });
  res.status(StatusCodes.OK).json(trip);
};

export const updateTripBudget = async (req, res) => {
  const result = await updateTripBudgetForUser(req.params.tripId, req.user.sub, req.body || {});
  res.status(StatusCodes.OK).json(result);
};

export const updateTripItinerary = async (req, res) => {
  const rawCities = req.body.cities;
  const cities = Array.isArray(rawCities)
    ? rawCities
    : rawCities && typeof rawCities === "object"
      ? Object.values(rawCities)
      : [];
  const result = await updateTripItineraryBuilderForUser(req.params.tripId, req.user.sub, cities);
  res.status(StatusCodes.OK).json(result);
};

export const addTripExpense = async (req, res) => {
  const result = await addTripExpenseForUser(req.params.tripId, req.user.sub, req.body || {});
  res.status(StatusCodes.OK).json(result);
};

export const deleteTrip = async (req, res) => {
  await deleteTripForUser(req.params.tripId, req.user.sub);
  res.status(StatusCodes.OK).json({
    message: "Trip deleted successfully."
  });
};
