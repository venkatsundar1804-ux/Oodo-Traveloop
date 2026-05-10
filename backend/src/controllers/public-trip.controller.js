import { StatusCodes } from "http-status-codes";
import { copyPublicTripToUser, getPublicTripByShareToken } from "../services/public-trip.service.js";

export const getPublicTrip = async (req, res) => {
  const trip = await getPublicTripByShareToken(req.params.shareToken);
  res.status(StatusCodes.OK).json(trip);
};

export const copyPublicTrip = async (req, res) => {
  const trip = await copyPublicTripToUser(req.params.shareToken, req.user.sub);
  res.status(StatusCodes.CREATED).json(trip);
};
