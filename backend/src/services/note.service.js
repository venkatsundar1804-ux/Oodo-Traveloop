import { StatusCodes } from "http-status-codes";
import { localStore, withFallback } from "../lib/local-store.js";
import { prisma } from "../lib/prisma.js";

const ensureTripOwnership = async (tripId, userId) => {
  const trip = await withFallback(
    () =>
      prisma.trip.findFirst({
        where: {
          id: tripId,
          ownerId: userId
        }
      }),
    () => localStore.findTripByIdForUser(tripId, userId)
  );

  if (!trip) {
    const error = new Error("Trip not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  return trip;
};

export const listNotesByTripForUser = async (tripId, userId) => {
  await ensureTripOwnership(tripId, userId);

  return withFallback(
    () =>
      prisma.tripNote.findMany({
        where: { tripId },
        orderBy: { updatedAt: "desc" }
      }),
    () => localStore.listNotesByTrip(tripId)
  );
};

export const createNoteForTrip = async (tripId, userId, payload) => {
  await ensureTripOwnership(tripId, userId);

  const content = payload.content?.trim();

  if (!content) {
    const error = new Error("Note content is required.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  return withFallback(
    () =>
      prisma.tripNote.create({
        data: {
          tripId,
          content
        }
      }),
    () =>
      localStore.createNote({
        tripId,
        content
      })
  );
};

export const updateNoteForTrip = async (tripId, noteId, userId, payload) => {
  await ensureTripOwnership(tripId, userId);

  const note = await withFallback(
    () =>
      prisma.tripNote.findFirst({
        where: {
          id: noteId,
          tripId
        }
      }),
    () => localStore.findNoteById(noteId, tripId)
  );

  if (!note) {
    const error = new Error("Note not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  const content = payload.content?.trim();

  if (!content) {
    const error = new Error("Note content is required.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  return withFallback(
    () =>
      prisma.tripNote.update({
        where: { id: noteId },
        data: { content }
      }),
    () => localStore.updateNote(noteId, content)
  );
};

export const deleteNoteForTrip = async (tripId, noteId, userId) => {
  await ensureTripOwnership(tripId, userId);

  const note = await withFallback(
    () =>
      prisma.tripNote.findFirst({
        where: {
          id: noteId,
          tripId
        }
      }),
    () => localStore.findNoteById(noteId, tripId)
  );

  if (!note) {
    const error = new Error("Note not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  await withFallback(
    () =>
      prisma.tripNote.delete({
        where: { id: noteId }
      }),
    () => localStore.deleteNote(noteId)
  );

  return { success: true };
};
