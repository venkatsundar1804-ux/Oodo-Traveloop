import crypto from "crypto";
import { StatusCodes } from "http-status-codes";
import { localStore, withFallback } from "../lib/local-store.js";
import { prisma } from "../lib/prisma.js";
import { createStarterCities, itineraryEntriesFromCities, normalizeBuilderCities } from "../utils/itinerary-builder.js";
import { deleteUploadedFile } from "../utils/file-storage.js";

const normalizeBudgetResponse = (budget, expenseEntries = []) => {
  const normalizedBudget = {
    totalBudget: Number(budget?.totalBudget || 0),
    estimatedSpent: Number(budget?.estimatedSpent || 0),
    actualSpent: Number(budget?.actualSpent || 0),
    lodgingBudget: Number(budget?.lodgingBudget || 0),
    transportBudget: Number(budget?.transportBudget || 0),
    foodBudget: Number(budget?.foodBudget || 0),
    activityBudget: Number(budget?.activityBudget || 0),
    miscellaneous: Number(budget?.miscellaneous || 0),
    currency: budget?.currency || "USD"
  };

  return {
    ...normalizedBudget,
    remainingBudget: normalizedBudget.totalBudget - normalizedBudget.actualSpent,
    expenseEntries: Array.isArray(expenseEntries) ? expenseEntries : []
  };
};

const budgetUpdateFromPayload = (payload = {}, existingBudget = null) => ({
  totalBudget: Number(payload.totalBudget ?? existingBudget?.totalBudget ?? 0),
  estimatedSpent: Number(payload.estimatedSpent ?? existingBudget?.estimatedSpent ?? 0),
  actualSpent: Number(payload.actualSpent ?? existingBudget?.actualSpent ?? 0),
  lodgingBudget: Number(payload.lodgingBudget ?? existingBudget?.lodgingBudget ?? 0),
  transportBudget: Number(payload.transportBudget ?? existingBudget?.transportBudget ?? 0),
  foodBudget: Number(payload.foodBudget ?? existingBudget?.foodBudget ?? 0),
  activityBudget: Number(payload.activityBudget ?? existingBudget?.activityBudget ?? 0),
  miscellaneous: Number(payload.miscellaneous ?? existingBudget?.miscellaneous ?? 0),
  currency: payload.currency || existingBudget?.currency || "USD"
});

const shouldUseLocalTripStore = async (userId) => {
  const localUser = await localStore.findUserById(userId);

  if (!localUser) {
    return false;
  }

  try {
    const prismaUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true }
    });

    return !prismaUser;
  } catch {
    return false;
  }
};

export const listTripsByUser = async (userId) =>
  (await shouldUseLocalTripStore(userId))
    ? localStore.listTripsByOwner(userId)
    : withFallback(
        () =>
          prisma.trip.findMany({
            where: { ownerId: userId },
            orderBy: { startDate: "asc" },
            include: {
              stops: {
                orderBy: { order: "asc" }
              },
              budget: true
            }
          }),
        () => localStore.listTripsByOwner(userId)
      );

export const createTripForUser = async (userId, payload) => {
  const { title, destination, startDate, endDate, budget, description, coverImageUrl } = payload;

  if (!title || !startDate || !endDate) {
    const error = new Error("Trip name, start date, and end date are required.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  if (new Date(startDate) > new Date(endDate)) {
    const error = new Error("Start date must be before or equal to end date.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  const starterCities = createStarterCities({
    destination: destination || title,
    startDate,
    endDate
  });
  const itineraryEntries = itineraryEntriesFromCities(starterCities, startDate);
  const createLocally = () =>
    localStore.createTrip({
      title,
      destination: destination || title,
      startDate,
      endDate,
      budget: budget ? Number(budget) : null,
      description,
      coverImageUrl,
      itinerary: itineraryEntries.map((entry) => ({
        ...entry,
        date: entry.date.toISOString()
      })),
      itineraryBuilder: starterCities,
      ownerId: userId
    });

  if (await shouldUseLocalTripStore(userId)) {
    return createLocally();
  }

  return withFallback(
    () =>
      prisma.trip.create({
        data: {
          shareToken: crypto.randomUUID(),
          title,
          destination: destination || title,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          ...(budget && { budget: { create: { totalBudget: Number(budget) } } }),
          description,
          coverImageUrl,
          itineraryData: JSON.stringify(starterCities),
          ownerId: userId
        }
      }),
    createLocally
  );
};

export const getTripByIdForUser = async (tripId, userId) => {
  const trip = await ((await shouldUseLocalTripStore(userId))
    ? localStore.findTripByIdForUser(tripId, userId)
    : withFallback(
        () =>
          prisma.trip.findFirst({
            where: {
              id: tripId,
              ownerId: userId
            },
            include: {
              stops: {
                orderBy: { order: "asc" }
              },
              budget: true
            }
          }),
        () => localStore.findTripByIdForUser(tripId, userId)
      ));

  if (!trip) {
    const error = new Error("Trip not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  return trip;
};

export const updateTripForUser = async (tripId, userId, payload) => {
  const existingTrip = await ((await shouldUseLocalTripStore(userId))
    ? localStore.findTripByIdForUser(tripId, userId)
    : withFallback(
        () =>
          prisma.trip.findFirst({
            where: {
              id: tripId,
              ownerId: userId
            }
          }),
        () => localStore.findTripByIdForUser(tripId, userId)
      ));

  if (!existingTrip) {
    const error = new Error("Trip not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  const {
    title,
    destination,
    startDate,
    endDate,
    budget,
    description,
    coverImageUrl
  } = payload;

  if (!title || !startDate || !endDate) {
    const error = new Error("Trip name, start date, and end date are required.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  if (new Date(startDate) > new Date(endDate)) {
    const error = new Error("Start date must be before or equal to end date.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  if (coverImageUrl && existingTrip.coverImageUrl && existingTrip.coverImageUrl !== coverImageUrl) {
    deleteUploadedFile(existingTrip.coverImageUrl);
  }

  const updateLocally = () =>
    localStore.updateTrip(existingTrip.id, {
      title,
      destination: destination || title,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      budget: budget ? Number(budget) : null,
      description,
      coverImageUrl: coverImageUrl || existingTrip.coverImageUrl
    });

  if (await shouldUseLocalTripStore(userId)) {
    return updateLocally();
  }

  return withFallback(
    () =>
      prisma.trip.update({
        where: { id: existingTrip.id },
        data: {
          title,
          destination: destination || title,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          ...(budget && { budget: { upsert: { create: { totalBudget: Number(budget) }, update: { totalBudget: Number(budget) } } } }),
          description,
          coverImageUrl: coverImageUrl || existingTrip.coverImageUrl
        }
      }),
    updateLocally
  );
};

export const deleteTripForUser = async (tripId, userId) => {
  const existingTrip = await ((await shouldUseLocalTripStore(userId))
    ? localStore.findTripByIdForUser(tripId, userId)
    : withFallback(
        () =>
          prisma.trip.findFirst({
            where: {
              id: tripId,
              ownerId: userId
            }
          }),
        () => localStore.findTripByIdForUser(tripId, userId)
      ));

  if (!existingTrip) {
    const error = new Error("Trip not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  if (await shouldUseLocalTripStore(userId)) {
    await localStore.deleteTrip(existingTrip.id);
  } else {
    await withFallback(
      () =>
        prisma.trip.delete({
          where: { id: existingTrip.id }
        }),
      () => localStore.deleteTrip(existingTrip.id)
    );
  }

  deleteUploadedFile(existingTrip.coverImageUrl);

  return { success: true };
};

export const getTripItineraryBuilderForUser = async (tripId, userId) => {
  const trip = await getTripByIdForUser(tripId, userId);

  let cities = [];
  if (trip.itineraryData) {
    try {
      cities = JSON.parse(trip.itineraryData);
    } catch {
      // ignore parse error
    }
  } else if (trip.itineraryBuilder?.length) {
    cities = normalizeBuilderCities(trip.itineraryBuilder);
  }

  if (!cities.length) {
    cities = createStarterCities({
      destination: trip.destination || trip.title,
      startDate: trip.startDate,
      endDate: trip.endDate
    });
  }

  return {
    tripId: trip.id,
    tripTitle: trip.title,
    cities
  };
};

export const updateTripItineraryBuilderForUser = async (tripId, userId, cities) => {
  const existingTrip = await getTripByIdForUser(tripId, userId);
  const normalizedCities = normalizeBuilderCities(cities);

  const persistLocally = async () => {
    await localStore.updateTrip(existingTrip.id, {
      itinerary: itineraryEntriesFromCities(normalizedCities, existingTrip.startDate).map((entry) => ({
        ...entry,
        date: entry.date.toISOString()
      })),
      itineraryBuilder: normalizedCities
    });

    return {
      tripId: existingTrip.id,
      tripTitle: existingTrip.title,
      cities: normalizedCities
    };
  };

  return withFallback(
    async () => {
      const updatedTrip = await prisma.trip.update({
        where: { id: existingTrip.id },
        data: {
          itineraryData: JSON.stringify(normalizedCities)
        }
      });

      return {
        tripId: updatedTrip.id,
        tripTitle: updatedTrip.title,
        cities: normalizedCities
      };
    },
    persistLocally
  );
};

export const getTripBudgetForUser = async (tripId, userId) => {
  const trip = await getTripByIdForUser(tripId, userId);

  return {
    tripId: trip.id,
    tripTitle: trip.title,
    budget: normalizeBudgetResponse(trip.budget, trip.expenseEntries)
  };
};

export const updateTripBudgetForUser = async (tripId, userId, payload) => {
  const trip = await getTripByIdForUser(tripId, userId);
  const nextBudget = budgetUpdateFromPayload(payload, trip.budget);

  const updateLocally = async () => {
    const updatedTrip = await localStore.updateTrip(trip.id, {
      budget: nextBudget
    });

    return {
      tripId: updatedTrip.id,
      tripTitle: updatedTrip.title,
      budget: normalizeBudgetResponse(updatedTrip.budget, updatedTrip.expenseEntries)
    };
  };

  if (await shouldUseLocalTripStore(userId)) {
    return updateLocally();
  }

  return withFallback(
    async () => {
      await prisma.budget.upsert({
        where: { tripId: trip.id },
        create: {
          tripId: trip.id,
          ...nextBudget
        },
        update: nextBudget
      });

      const updatedTrip = await prisma.trip.findUnique({
        where: { id: trip.id },
        include: { budget: true }
      });

      return {
        tripId: updatedTrip.id,
        tripTitle: updatedTrip.title,
        budget: normalizeBudgetResponse(updatedTrip.budget, [])
      };
    },
    updateLocally
  );
};

export const addTripExpenseForUser = async (tripId, userId, payload) => {
  const trip = await getTripByIdForUser(tripId, userId);
  const amount = Number(payload.amount || 0);
  const category = payload.category || "miscellaneous";
  const note = payload.note || "";

  if (!amount || amount <= 0) {
    const error = new Error("Expense amount must be greater than zero.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  const currentBudget = budgetUpdateFromPayload({}, trip.budget);
  const nextBudget = {
    ...currentBudget,
    actualSpent: Number(currentBudget.actualSpent || 0) + amount
  };

  const nextExpenseEntry = {
    id: crypto.randomUUID(),
    amount,
    category,
    note,
    createdAt: new Date().toISOString()
  };

  const updateLocally = async () => {
    const updatedTrip = await localStore.updateTrip(trip.id, {
      budget: nextBudget,
      expenseEntries: [...(trip.expenseEntries || []), nextExpenseEntry]
    });

    return {
      tripId: updatedTrip.id,
      tripTitle: updatedTrip.title,
      budget: normalizeBudgetResponse(updatedTrip.budget, updatedTrip.expenseEntries)
    };
  };

  if (await shouldUseLocalTripStore(userId)) {
    return updateLocally();
  }

  return withFallback(
    async () => {
      await prisma.budget.upsert({
        where: { tripId: trip.id },
        create: {
          tripId: trip.id,
          ...nextBudget
        },
        update: {
          actualSpent: nextBudget.actualSpent,
          currency: nextBudget.currency
        }
      });

      const updatedTrip = await prisma.trip.findUnique({
        where: { id: trip.id },
        include: { budget: true }
      });

      return {
        tripId: updatedTrip.id,
        tripTitle: updatedTrip.title,
        budget: normalizeBudgetResponse(updatedTrip.budget, [])
      };
    },
    updateLocally
  );
};
