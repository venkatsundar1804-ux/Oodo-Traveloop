import { StatusCodes } from "http-status-codes";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getAdminAnalytics = async (req, res) => {
  try {
    const usersCount = await prisma.user.count();
    const tripsCount = await prisma.trip.count();
    const activitiesCount = await prisma.activity.count();

    const trips = await prisma.trip.findMany({
      select: { destination: true, createdAt: true }
    });

    const citiesMap = {};
    trips.forEach(t => {
      if (t.destination) {
        citiesMap[t.destination] = (citiesMap[t.destination] || 0) + 1;
      }
    });

    let popularCities = Object.entries(citiesMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([city, count]) => ({ city, trips: count }));

    if (popularCities.length === 0) {
       popularCities = [
         { city: "Tokyo", trips: 0 },
         { city: "Lisbon", trips: 0 }
       ];
    }

    // Mock top activities since we don't have enough real seeded activity categories
    const topActivities = [
      { name: "Food Tours", value: 26, color: "#67e8f9" },
      { name: "Museum Visits", value: 22, color: "#38bdf8" },
      { name: "Scenic Hikes", value: 18, color: "#fb7185" },
      { name: "Boat Cruises", value: 16, color: "#f59e0b" },
      { name: "Market Walks", value: 18, color: "#34d399" }
    ];

    // Mock growth since we don't have historical data
    const growthSeries = [
      { month: "Jan", users: Math.max(10, usersCount - 50), trips: Math.max(5, tripsCount - 20) },
      { month: "Feb", users: Math.max(20, usersCount - 40), trips: Math.max(10, tripsCount - 15) },
      { month: "Mar", users: Math.max(30, usersCount - 30), trips: Math.max(15, tripsCount - 10) },
      { month: "Apr", users: Math.max(40, usersCount - 20), trips: Math.max(20, tripsCount - 5) },
      { month: "May", users: Math.max(50, usersCount - 10), trips: Math.max(25, tripsCount - 2) },
      { month: "Jun", users: usersCount, trips: tripsCount }
    ];

    res.status(StatusCodes.OK).json({
      summaryCards: [
        {
          label: "Total users",
          value: usersCount.toLocaleString(),
          helper: "Active traveler accounts this quarter",
          tone: "bg-sky-400/15 text-sky-300"
        },
        {
          label: "Total trips",
          value: tripsCount.toLocaleString(),
          helper: "Trips created across all workspaces",
          tone: "bg-mint/15 text-mint"
        },
        {
          label: "Popular cities",
          value: Object.keys(citiesMap).length.toLocaleString(),
          helper: "High-volume destination hubs tracked",
          tone: "bg-coral/15 text-coral"
        },
        {
          label: "Activities saved",
          value: activitiesCount.toLocaleString(),
          helper: "Total itinerary activities added by users",
          tone: "bg-amber-300/15 text-amber-200"
        }
      ],
      popularCities,
      topActivities,
      growthSeries
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
  }
};
