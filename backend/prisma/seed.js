import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.sharedTrip.deleteMany();
  await prisma.note.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.stop.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", 10);

  const [owner, collaborator] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Ava Morgan",
        email: "ava@traveloop.dev",
        passwordHash,
        timezone: "America/New_York",
      },
    }),
    prisma.user.create({
      data: {
        name: "Leo Chen",
        email: "leo@traveloop.dev",
        passwordHash,
        timezone: "Europe/Paris",
      },
    }),
  ]);

  const trip = await prisma.trip.create({
    data: {
      ownerId: owner.id,
      title: "Summer in Japan",
      destination: "Tokyo, Kyoto, Osaka",
      description: "Two-week food and culture trip across Japan.",
      startDate: new Date("2026-07-06T00:00:00.000Z"),
      endDate: new Date("2026-07-20T00:00:00.000Z"),
      status: "PLANNING",
      currency: "JPY",
      travelerCount: 2,
      budget: {
        create: {
          totalBudget: 420000,
          estimatedSpent: 286500,
          actualSpent: 0,
          lodgingBudget: 140000,
          transportBudget: 90000,
          foodBudget: 70000,
          activityBudget: 85000,
          miscellaneous: 35000,
          currency: "JPY",
        },
      },
      sharedTrips: {
        create: {
          userId: collaborator.id,
          invitedById: owner.id,
          role: "EDITOR",
          acceptedAt: new Date("2026-05-09T09:30:00.000Z"),
        },
      },
    },
  });

  const [tokyoStop, kyotoStop] = await Promise.all([
    prisma.stop.create({
      data: {
        tripId: trip.id,
        name: "Tokyo",
        city: "Tokyo",
        country: "Japan",
        startDate: new Date("2026-07-06T00:00:00.000Z"),
        endDate: new Date("2026-07-11T00:00:00.000Z"),
        order: 1,
        notes: "Stay near Shinjuku for easier train access.",
      },
    }),
    prisma.stop.create({
      data: {
        tripId: trip.id,
        name: "Kyoto",
        city: "Kyoto",
        country: "Japan",
        startDate: new Date("2026-07-11T00:00:00.000Z"),
        endDate: new Date("2026-07-16T00:00:00.000Z"),
        order: 2,
        notes: "Focus on temples and an evening food tour.",
      },
    }),
  ]);

  await prisma.activity.createMany({
    data: [
      {
        tripId: trip.id,
        stopId: tokyoStop.id,
        title: "Tsukiji food tour",
        category: "FOOD",
        status: "BOOKED",
        locationName: "Tsukiji Outer Market",
        startsAt: new Date("2026-07-07T01:00:00.000Z"),
        endsAt: new Date("2026-07-07T04:00:00.000Z"),
        estimatedCost: 18000,
        actualCost: 0,
        currency: "JPY",
        bookingUrl: "https://example.com/tsukiji-tour",
      },
      {
        tripId: trip.id,
        stopId: tokyoStop.id,
        title: "Shibuya Sky sunset visit",
        category: "SIGHTSEEING",
        status: "PLANNED",
        locationName: "Shibuya Sky",
        startsAt: new Date("2026-07-08T09:30:00.000Z"),
        endsAt: new Date("2026-07-08T11:00:00.000Z"),
        estimatedCost: 4000,
        actualCost: 0,
        currency: "JPY",
      },
      {
        tripId: trip.id,
        stopId: kyotoStop.id,
        title: "Fushimi Inari early walk",
        category: "CULTURE",
        status: "PLANNED",
        locationName: "Fushimi Inari Taisha",
        startsAt: new Date("2026-07-12T22:30:00.000Z"),
        endsAt: new Date("2026-07-13T01:00:00.000Z"),
        estimatedCost: 0,
        actualCost: 0,
        currency: "JPY",
      },
      {
        tripId: trip.id,
        stopId: null,
        title: "Shinkansen from Tokyo to Kyoto",
        category: "TRANSPORT",
        status: "BOOKED",
        startsAt: new Date("2026-07-11T03:00:00.000Z"),
        endsAt: new Date("2026-07-11T05:15:00.000Z"),
        estimatedCost: 28000,
        actualCost: 0,
        currency: "JPY",
        confirmationCode: "JR-TRAVELOOP-2026",
      },
    ],
  });

  await prisma.checklistItem.createMany({
    data: [
      {
        tripId: trip.id,
        title: "Renew travel insurance",
        isCompleted: false,
        dueDate: new Date("2026-06-01T00:00:00.000Z"),
        order: 1,
      },
      {
        tripId: trip.id,
        stopId: tokyoStop.id,
        title: "Reserve hotel in Shinjuku",
        isCompleted: true,
        order: 2,
      },
      {
        tripId: trip.id,
        stopId: kyotoStop.id,
        title: "Book tea ceremony",
        isCompleted: false,
        order: 3,
      },
    ],
  });

  await prisma.note.createMany({
    data: [
      {
        tripId: trip.id,
        title: "Packing note",
        content: "Bring a lightweight rain jacket and portable charger.",
      },
      {
        tripId: trip.id,
        stopId: kyotoStop.id,
        title: "Kyoto ideas",
        content: "Try Nishiki Market for lunch and keep one flexible evening.",
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
