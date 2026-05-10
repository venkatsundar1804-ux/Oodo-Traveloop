const destinations = [
  { city: "Bali", country: "Indonesia", bestTime: "6:30 AM", area: "Ubud Highlands" },
  { city: "Bangkok", country: "Thailand", bestTime: "8:00 PM", area: "Ratchada District" },
  { city: "Paris", country: "France", bestTime: "9:00 AM", area: "Le Marais" },
  { city: "Sydney", country: "Australia", bestTime: "11:00 AM", area: "Circular Quay" },
  { city: "Tokyo", country: "Japan", bestTime: "7:00 AM", area: "Shibuya" },
  { city: "Tokyo", country: "Japan", bestTime: "8:30 AM", area: "Asakusa" },
  { city: "Tokyo", country: "Japan", bestTime: "6:30 PM", area: "Shinjuku" },
  { city: "Tokyo", country: "Japan", bestTime: "10:00 AM", area: "Ueno" },
  { city: "Tokyo", country: "Japan", bestTime: "4:30 PM", area: "Ginza" },
  { city: "Tokyo", country: "Japan", bestTime: "7:30 PM", area: "Akihabara" },
  { city: "Tokyo", country: "Japan", bestTime: "9:00 AM", area: "Harajuku" },
  { city: "Tokyo", country: "Japan", bestTime: "5:30 PM", area: "Odaiba" },
  { city: "Queenstown", country: "New Zealand", bestTime: "7:00 AM", area: "Lake Wakatipu" },
  { city: "Tuscany", country: "Italy", bestTime: "2:00 PM", area: "Chianti Hills" },
  { city: "Seville", country: "Spain", bestTime: "10:30 AM", area: "Santa Cruz" },
  { city: "Kyoto", country: "Japan", bestTime: "7:30 AM", area: "Gion District" },
  { city: "Osaka", country: "Japan", bestTime: "8:00 PM", area: "Dotonbori" },
  { city: "Singapore", country: "Singapore", bestTime: "6:00 PM", area: "Marina Bay" },
  { city: "Seoul", country: "South Korea", bestTime: "9:00 PM", area: "Myeong-dong" },
  { city: "Dubai", country: "UAE", bestTime: "5:00 PM", area: "Downtown Dubai" },
  { city: "London", country: "United Kingdom", bestTime: "10:00 AM", area: "Notting Hill" },
  { city: "New York", country: "USA", bestTime: "8:00 PM", area: "SoHo" }
];

const detailByCategory = {
  adventure: {
    vibe: "Best for travelers who want movement, adrenaline, and a strong story moment in the day.",
    tips: "Wear flexible layers, carry water, and leave buffer time afterward for recovery or transport."
  },
  food: {
    vibe: "Ideal for travelers who plan around local flavors, neighborhoods, and social evenings.",
    tips: "Book ahead if possible and keep room in the itinerary for a slower meal or local market stop."
  },
  sightseeing: {
    vibe: "Perfect for first-time visitors or anyone building a classic destination highlight reel.",
    tips: "Go earlier in the day for lighter crowds and better photos, then pair it with a nearby cafe or walk."
  },
  budget: {
    vibe: "A smart value pick that adds variety to the trip without pushing spending too hard.",
    tips: "Use this as a flexible filler around your anchor experiences to keep the day balanced and affordable."
  }
};

export const activitySearchApi = {
  async listActivities() {
    const response = await fetch("/mock/activities.json");
    if (!response.ok) throw new Error("Failed to fetch activities");
    const data = await response.json();

    return data.map((activity, index) => {
      const destination = destinations[index % destinations.length];
      const detail = detailByCategory[activity.category] || detailByCategory.sightseeing;

      return {
        ...activity,
        city: destination.city,
        country: destination.country,
        neighborhood: destination.area,
        locationTags: [destination.city, destination.country, destination.area, `${destination.city} ${destination.country}`],
        bestTime: destination.bestTime,
        summary: `${activity.title} is a ${activity.category} experience in ${destination.city} that fits neatly into a modern travel itinerary.`,
        details: `${detail.vibe} ${detail.tips}`,
        highlights: [
          `${destination.area}, ${destination.city}`,
          `Best around ${destination.bestTime}`,
          `${activity.duration} window with ${activity.estimatedCost} expected spend`
        ]
      };
    });
  }
};
