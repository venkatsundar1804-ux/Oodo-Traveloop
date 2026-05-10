import { create } from "zustand";

const createId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

const normalizeCities = (cities = []) =>
  cities.map((city, cityIndex) => ({
    id: city.id || createId(`city-${cityIndex + 1}`),
    name: city.name || `City ${cityIndex + 1}`,
    country: city.country || "",
    days: (city.days || []).map((day, dayIndex) => ({
      id: day.id || createId(`day-${cityIndex + 1}-${dayIndex + 1}`),
      label: day.label || `Day ${dayIndex + 1}`,
      theme: day.theme || "",
      activities: (day.activities || []).map((activity, activityIndex) => ({
        id: activity.id || createId(`activity-${cityIndex + 1}-${dayIndex + 1}-${activityIndex + 1}`),
        time: activity.time || "12:00",
        title: activity.title || ""
      }))
    }))
  }));

export const useItineraryBuilderStore = create((set, get) => ({
  cities: [],
  selectedCityId: "",
  replaceCities: (cities) =>
    set(() => {
      const normalized = normalizeCities(cities);
      return {
        cities: normalized,
        selectedCityId: normalized[0]?.id || ""
      };
    }),
  addCity: ({ name, country }) =>
    set((state) => {
      const newCity = {
        id: createId("city"),
        name,
        country,
        days: [
          {
            id: createId("day"),
            label: `Day ${state.cities.reduce((count, city) => count + city.days.length, 0) + 1}`,
            theme: "Arrival day",
            activities: []
          }
        ]
      };

      return {
        cities: [...state.cities, newCity],
        selectedCityId: newCity.id
      };
    }),
  selectCity: (cityId) => set({ selectedCityId: cityId }),
  reorderCities: (nextCities) =>
    set((state) => ({
      cities: nextCities,
      selectedCityId: state.selectedCityId || nextCities[0]?.id || ""
    })),
  addDayToCity: (cityId, theme) =>
    set((state) => ({
      cities: state.cities.map((city) => {
        if (city.id !== cityId) {
          return city;
        }

        const dayCount = state.cities.reduce((count, currentCity) => count + currentCity.days.length, 0) + 1;
        return {
          ...city,
          days: [
            ...city.days,
            {
              id: createId("day"),
              label: `Day ${dayCount}`,
              theme: theme || "New chapter",
              activities: []
            }
          ]
        };
      })
    })),
  addActivityToDay: (cityId, dayId, activity) =>
    set((state) => ({
      cities: state.cities.map((city) => {
        if (city.id !== cityId) {
          return city;
        }

        return {
          ...city,
          days: city.days.map((day) => {
            if (day.id !== dayId) {
              return day;
            }

            return {
              ...day,
              activities: [
                ...day.activities,
                {
                  id: createId("activity"),
                  time: activity.time || "12:00",
                  title: activity.title
                }
              ]
            };
          })
        };
      })
    }))
}));
