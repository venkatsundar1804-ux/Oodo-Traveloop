import crypto from "crypto";
import { StatusCodes } from "http-status-codes";
import { localStore, withFallback } from "../lib/local-store.js";
import { prisma } from "../lib/prisma.js";

const publicTripInclude = {
  stops: {
    orderBy: { order: "asc" }
  }
};

export const getPublicTripByShareToken = async (shareToken) => {
  const trip = await withFallback(
    () =>
      prisma.trip.findUnique({
        where: { shareToken },
        include: publicTripInclude
      }),
    () => localStore.findTripByShareToken(shareToken)
  );

  if (!trip) {
    const error = new Error("Shared itinerary not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  return trip;
};

export const copyPublicTripToUser = async (shareToken, userId) => {
  const sharedTrip = await getPublicTripByShareToken(shareToken);

  return withFallback(
    () =>
      prisma.trip.create({
        data: {
          shareToken: crypto.randomUUID(),
          title: `${sharedTrip.title} Copy`,
          destination: sharedTrip.destination,
          startDate: sharedTrip.startDate,
          endDate: sharedTrip.endDate,
          description: sharedTrip.description,
          coverImageUrl: sharedTrip.coverImageUrl,
          status: "PLANNING",
          ownerId: userId,
          itineraryData: sharedTrip.itineraryData
        },
        include: publicTripInclude
      }),
    () =>
      localStore.createTrip({
        shareToken: crypto.randomUUID(),
        title: `${sharedTrip.title} Copy`,
        destination: sharedTrip.destination,
        startDate: sharedTrip.startDate,
        endDate: sharedTrip.endDate,
        description: sharedTrip.description,
        coverImageUrl: sharedTrip.coverImageUrl,
        status: "PLANNING",
        ownerId: userId,
        itineraryBuilder: sharedTrip.itineraryBuilder || []
      })
  );
};
