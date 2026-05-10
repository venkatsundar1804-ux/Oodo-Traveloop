const BUILDER_PREFIX = "__TRAVELOOP_ITINERARY__";

const slugifySegment = (value = "") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "trip";

export const createStarterCities = ({ destination, startDate, endDate }) => {
  const cityName = (destination || "Trip stop")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)[0] || "Trip stop";
  const country = (destination || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)[1] || "";

  const start = startDate ? new Date(startDate) : new Date();
  const end = endDate ? new Date(endDate) : start;
  const diffMs = end.getTime() - start.getTime();
  const totalDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
  const cityId = `city-${slugifySegment(cityName)}`;

  return [
    {
      id: cityId,
      name: cityName,
      country,
      days: Array.from({ length: totalDays }, (_, dayIndex) => ({
        id: `${cityId}-day-${dayIndex + 1}`,
        label: `Day ${dayIndex + 1}`,
        theme: dayIndex === 0 ? "Arrival and first highlights" : "",
        activities: []
      }))
    }
  ];
};

export const createBuilderPayload = (city, day) => ({
  cityId: city.id,
  cityName: city.name,
  country: city.country,
  dayId: day.id,
  label: day.label,
  theme: day.theme || "",
  activities: Array.isArray(day.activities)
    ? day.activities.map((activity) => ({
        id: activity.id,
        time: activity.time || "12:00",
        title: activity.title || ""
      }))
    : []
});

export const encodeBuilderNote = (payload) => `${BUILDER_PREFIX}${JSON.stringify(payload)}`;

export const decodeBuilderNote = (note) => {
  if (!note || !note.startsWith(BUILDER_PREFIX)) {
    return null;
  }

  try {
    return JSON.parse(note.slice(BUILDER_PREFIX.length));
  } catch {
    return null;
  }
};

export const normalizeBuilderCities = (cities = []) =>
  cities.map((city, cityIndex) => ({
    id: city.id || `city-${cityIndex + 1}`,
    name: city.name || `City ${cityIndex + 1}`,
    country: city.country || "",
    days: (city.days || []).map((day, dayIndex) => ({
      id: day.id || `day-${cityIndex + 1}-${dayIndex + 1}`,
      label: day.label || `Day ${dayIndex + 1}`,
      theme: day.theme || "",
      activities: (day.activities || []).map((activity, activityIndex) => ({
        id: activity.id || `activity-${cityIndex + 1}-${dayIndex + 1}-${activityIndex + 1}`,
        time: activity.time || "12:00",
        title: activity.title || ""
      }))
    }))
  }));

export const itineraryEntriesFromCities = (cities, startDate) => {
  const normalized = normalizeBuilderCities(cities);
  const baseDate = startDate ? new Date(startDate) : new Date();
  let offset = 0;

  return normalized.flatMap((city) =>
    city.days.map((day) => {
      const date = new Date(baseDate);
      date.setDate(baseDate.getDate() + offset);
      offset += 1;

      return {
        id: day.id,
        date,
        notes: encodeBuilderNote(createBuilderPayload(city, day))
      };
    })
  );
};

export const citiesFromItineraryEntries = (entries = []) => {
  const cityMap = new Map();

  entries.forEach((entry) => {
    const payload = decodeBuilderNote(entry.notes);

    if (!payload) {
      return;
    }

    if (!cityMap.has(payload.cityId)) {
      cityMap.set(payload.cityId, {
        id: payload.cityId,
        name: payload.cityName,
        country: payload.country,
        days: []
      });
    }

    cityMap.get(payload.cityId).days.push({
      id: payload.dayId,
      label: payload.label,
      theme: payload.theme || "",
      activities: Array.isArray(payload.activities) ? payload.activities : []
    });
  });

  return normalizeBuilderCities(Array.from(cityMap.values()));
};
