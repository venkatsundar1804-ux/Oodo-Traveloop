import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

const dataDir = path.resolve("backend", "data");
const dataFile = path.join(dataDir, "local-store.json");

const createEmptyStore = () => ({
  users: [],
  trips: [],
  notes: [],
});

const normalizeBudget = (budget) => {
  if (!budget && budget !== 0) {
    return null;
  }

  if (typeof budget === "number") {
    return {
      totalBudget: budget,
      estimatedSpent: 0,
      actualSpent: 0,
      lodgingBudget: 0,
      transportBudget: 0,
      foodBudget: 0,
      activityBudget: 0,
      miscellaneous: 0,
      currency: "USD",
    };
  }

  return {
    totalBudget: Number(budget.totalBudget || 0),
    estimatedSpent: Number(budget.estimatedSpent || 0),
    actualSpent: Number(budget.actualSpent || 0),
    lodgingBudget: Number(budget.lodgingBudget || 0),
    transportBudget: Number(budget.transportBudget || 0),
    foodBudget: Number(budget.foodBudget || 0),
    activityBudget: Number(budget.activityBudget || 0),
    miscellaneous: Number(budget.miscellaneous || 0),
    currency: budget.currency || "USD",
  };
};

const normalizeTripRecord = (trip) => ({
  ...trip,
  budget: normalizeBudget(trip.budget),
  expenseEntries: Array.isArray(trip.expenseEntries) ? trip.expenseEntries : [],
});

async function ensureStoreFile() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(dataFile);
  } catch {
    await fs.writeFile(dataFile, JSON.stringify(createEmptyStore(), null, 2));
  }
}

async function readStore() {
  await ensureStoreFile();
  const raw = await fs.readFile(dataFile, "utf8");

  try {
    return JSON.parse(raw);
  } catch {
    const fresh = createEmptyStore();
    await fs.writeFile(dataFile, JSON.stringify(fresh, null, 2));
    return fresh;
  }
}

async function writeStore(store) {
  await ensureStoreFile();
  await fs.writeFile(dataFile, JSON.stringify(store, null, 2));
}

export const isDatabaseUnavailable = (error) => {
  const message = error?.message || "";
  return (
    error?.code === "P1001" ||
    message.includes("Can't reach database server") ||
    message.includes("ECONNREFUSED")
  );
};

export const withFallback = async (primary, fallback) => {
  try {
    return await primary();
  } catch (error) {
    if (!isDatabaseUnavailable(error)) {
      throw error;
    }

    return fallback();
  }
};

export const localStore = {
  async findUserByEmail(email) {
    const store = await readStore();
    return store.users.find((user) => user.email === email) || null;
  },

  async findUserById(userId) {
    const store = await readStore();
    return store.users.find((user) => user.id === userId) || null;
  },

  async createUser({ name, email, passwordHash }) {
    const store = await readStore();
    const now = new Date().toISOString();
    const user = {
      id: randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };

    store.users.push(user);
    await writeStore(store);
    return user;
  },

  async listTripsByOwner(ownerId) {
    const store = await readStore();
    return store.trips
      .filter((trip) => trip.ownerId === ownerId)
      .map(normalizeTripRecord)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  },

  async createTrip(payload) {
    const store = await readStore();
    const now = new Date().toISOString();
    const trip = {
      id: randomUUID(),
      shareToken: payload.shareToken || randomUUID(),
      title: payload.title,
      destination: payload.destination,
      startDate: new Date(payload.startDate).toISOString(),
      endDate: new Date(payload.endDate).toISOString(),
      budget: normalizeBudget(payload.budget),
      description: payload.description ?? null,
      coverImageUrl: payload.coverImageUrl ?? null,
      status: payload.status ?? "PLANNING",
      ownerId: payload.ownerId,
      itinerary: payload.itinerary ?? [],
      itineraryBuilder: payload.itineraryBuilder ?? [],
      expenseEntries: payload.expenseEntries ?? [],
      createdAt: now,
      updatedAt: now,
    };

    store.trips.push(trip);
    await writeStore(store);
    return normalizeTripRecord(trip);
  },

  async findTripByIdForUser(tripId, userId) {
    const store = await readStore();
    const trip = store.trips.find((trip) => trip.id === tripId && trip.ownerId === userId) || null;
    return trip ? normalizeTripRecord(trip) : null;
  },

  async findTripByShareToken(shareToken) {
    const store = await readStore();
    const trip = store.trips.find((trip) => trip.shareToken === shareToken) || null;
    return trip ? normalizeTripRecord(trip) : null;
  },

  async updateTrip(tripId, updater) {
    const store = await readStore();
    const index = store.trips.findIndex((trip) => trip.id === tripId);

    if (index === -1) {
      return null;
    }

    const updatedTrip = {
      ...store.trips[index],
      ...updater,
      ...(Object.prototype.hasOwnProperty.call(updater, "budget") ? { budget: normalizeBudget(updater.budget) } : {}),
      ...(Object.prototype.hasOwnProperty.call(updater, "expenseEntries")
        ? { expenseEntries: Array.isArray(updater.expenseEntries) ? updater.expenseEntries : [] }
        : {}),
      updatedAt: new Date().toISOString(),
    };

    store.trips[index] = updatedTrip;
    await writeStore(store);
    return normalizeTripRecord(updatedTrip);
  },

  async deleteTrip(tripId) {
    const store = await readStore();
    store.trips = store.trips.filter((trip) => trip.id !== tripId);
    store.notes = store.notes.filter((note) => note.tripId !== tripId);
    await writeStore(store);
  },

  async listNotesByTrip(tripId) {
    const store = await readStore();
    return store.notes
      .filter((note) => note.tripId === tripId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  async createNote({ tripId, content }) {
    const store = await readStore();
    const now = new Date().toISOString();
    const note = {
      id: randomUUID(),
      tripId,
      content,
      createdAt: now,
      updatedAt: now,
    };

    store.notes.push(note);
    await writeStore(store);
    return note;
  },

  async findNoteById(noteId, tripId) {
    const store = await readStore();
    return store.notes.find((note) => note.id === noteId && note.tripId === tripId) || null;
  },

  async updateNote(noteId, content) {
    const store = await readStore();
    const index = store.notes.findIndex((note) => note.id === noteId);

    if (index === -1) {
      return null;
    }

    store.notes[index] = {
      ...store.notes[index],
      content,
      updatedAt: new Date().toISOString(),
    };

    await writeStore(store);
    return store.notes[index];
  },

  async deleteNote(noteId) {
    const store = await readStore();
    store.notes = store.notes.filter((note) => note.id !== noteId);
    await writeStore(store);
  },
};
