import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Link, useSearchParams } from "react-router-dom";
import { activitySearchApi } from "../services/activitySearch.js";
import { tripApi } from "../services/trips.js";
import { useAuth } from "../context/AuthContext.jsx";

const categories = ["all", "adventure", "food", "sightseeing", "budget"];

function FilterChip({ label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
        isActive
          ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950"
          : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
      }`}
    >
      {label}
    </button>
  );
}

function ActivitySkeletonCard() {
  return (
    <div className="glass-panel overflow-hidden rounded-[2rem] border border-slate-200 animate-pulse">
      <div className="h-52 bg-slate-100" />
      <div className="p-5">
        <div className="h-4 w-20 rounded-full bg-slate-100" />
        <div className="mt-4 h-7 w-3/4 rounded-full bg-slate-100" />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="h-16 rounded-[1rem] bg-slate-100" />
          <div className="h-16 rounded-[1rem] bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

function ActivityCard({ activity, index, onClick }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -8 }}
      className="glass-panel overflow-hidden rounded-[2rem] border border-slate-200 text-slate-900 shadow-glow"
    >
      <button type="button" onClick={() => onClick(activity)} className="w-full text-left">
        <div className="relative h-56 overflow-hidden">
          <img src={activity.image} alt={activity.title} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/95 to-transparent" />
          <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs uppercase tracking-[0.24em] text-sky-600">
            {activity.category}
          </span>
        </div>

        <div className="p-5">
          <h3 className="text-2xl font-semibold leading-tight">{activity.title}</h3>
          <p className="mt-2 text-sm text-slate-500">
            {activity.city}, {activity.country}
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Duration</p>
              <p className="mt-2 text-sm font-medium text-slate-900">{activity.duration}</p>
            </div>
            <div className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Estimated cost</p>
              <p className="mt-2 text-sm font-medium text-slate-900">{activity.estimatedCost}</p>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}

function getActivitySummary(activity) {
  return activity.summary || "A travel activity designed to fit neatly into a modern itinerary.";
}

function ActivityDetailsModal({
  selectedActivity,
  selectedTripId,
  setSelectedTripId,
  tripCities,
  selectedCityId,
  setSelectedCityId,
  selectedDayId,
  setSelectedDayId,
  selectedCity,
  trips,
  isAdding,
  onAddToTrip,
  onClose
}) {
  if (!selectedActivity || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="activity-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[300] bg-slate-900/55 backdrop-blur-sm"
      >
        <div className="absolute inset-0 flex items-center justify-center p-4 pb-24 md:pb-6">
          <motion.div
            key="activity-modal-content"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(event) => event.stopPropagation()}
            className="relative z-[301] flex h-full max-h-[min(820px,calc(100vh-2rem))] w-full max-w-2xl min-h-0 flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl"
          >
            <div className="relative h-56 shrink-0 md:h-64">
              <img src={selectedActivity.image} alt={selectedActivity.title} className="h-full w-full object-cover" />
              <button
                onClick={onClose}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/55 text-white backdrop-blur hover:bg-slate-900/75"
                aria-label="Close activity details"
              >
                X
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="space-y-5 p-6 text-slate-900">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                      {selectedActivity.category}
                    </span>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                      {selectedActivity.city}, {selectedActivity.country}
                    </span>
                  </div>
                  <h3 className="mt-4 text-3xl font-semibold">{selectedActivity.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{selectedActivity.neighborhood}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Duration</p>
                    <p className="mt-2 font-medium">{selectedActivity.duration}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Estimated cost</p>
                    <p className="mt-2 font-medium">{selectedActivity.estimatedCost}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Best time</p>
                    <p className="mt-2 font-medium">{selectedActivity.bestTime}</p>
                  </div>
                </div>

                <p className="text-sm leading-7 text-slate-600">{getActivitySummary(selectedActivity)}</p>
                <p className="text-sm leading-7 text-slate-600">{selectedActivity.details}</p>

                <div className="grid gap-3">
                  {selectedActivity.highlights?.map((highlight) => (
                    <div key={highlight} className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                      {highlight}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-100 bg-white/95 p-5 backdrop-blur">
              <p className="mb-3 text-sm font-semibold">Add to trip itinerary</p>

              {trips.length ? (
                <div className="grid gap-3">
                  <select
                    value={selectedTripId}
                    onChange={(event) => setSelectedTripId(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-sky-300"
                  >
                    {trips.map((trip) => (
                      <option key={trip.id} value={trip.id}>
                        {trip.title}
                      </option>
                    ))}
                  </select>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      value={selectedCityId}
                      onChange={(event) => setSelectedCityId(event.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-sky-300"
                    >
                      {tripCities.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                      {tripCities.length === 0 ? <option value="">No cities found</option> : null}
                    </select>

                    <select
                      value={selectedDayId}
                      onChange={(event) => setSelectedDayId(event.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-sky-300"
                    >
                      {(selectedCity?.days || []).map((day) => (
                        <option key={day.id} value={day.id}>
                          {day.label}
                        </option>
                      ))}
                      {!(selectedCity?.days || []).length ? <option value="">No days found</option> : null}
                    </select>
                  </div>

                  {!tripCities.length ? (
                    <p className="text-sm text-sky-600">
                      This trip is empty right now. Traveloop will create the first stop automatically when you add this place.
                    </p>
                  ) : null}

                  <button
                    onClick={onAddToTrip}
                    disabled={isAdding || !selectedTripId}
                    className="w-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 font-semibold text-slate-950 transition hover:brightness-105 disabled:opacity-50"
                  >
                    {isAdding ? "Adding..." : "Add to trip"}
                  </button>
                </div>
              ) : (
                <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-700">Create a trip first to save this place into your itinerary.</p>
                  <Link
                    to={`/trips/new?destination=${encodeURIComponent(`${selectedActivity.city}, ${selectedActivity.country}`)}&title=${encodeURIComponent(`${selectedActivity.city} Trip`)}`}
                    className="mt-4 inline-flex rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105"
                  >
                    Create trip for this place
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}

export default function ActivitySearchPage() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const [activities, setActivities] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("query") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [tripCities, setTripCities] = useState([]);
  const [selectedCityId, setSelectedCityId] = useState("");
  const [selectedDayId, setSelectedDayId] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const requestedTripId = searchParams.get("tripId") || "";

  useEffect(() => {
    tripApi
      .list(token)
      .then((data) => {
        setTrips(data);
        const preferredTripId = data.find((trip) => trip.id === requestedTripId)?.id || data[0]?.id || "";
        setSelectedTripId(preferredTripId);
      })
      .catch(() => {});
  }, [requestedTripId, token]);

  useEffect(() => {
    const loadActivities = async () => {
      try {
        setError("");
        const data = await activitySearchApi.listActivities();
        setActivities(data);
      } catch {
        setError("Unable to load activity ideas right now.");
      } finally {
        setIsLoading(false);
      }
    };

    loadActivities();
  }, []);

  useEffect(() => {
    if (!selectedActivity || !selectedTripId) {
      setTripCities([]);
      setSelectedCityId("");
      setSelectedDayId("");
      return;
    }

    tripApi
      .getItinerary(token, selectedTripId)
      .then((data) => {
        const cities = data.cities || [];
        setTripCities(cities);
        setSelectedCityId(cities[0]?.id || "");
        setSelectedDayId(cities[0]?.days?.[0]?.id || "");
      })
      .catch(() => {
        setTripCities([]);
        setSelectedCityId("");
        setSelectedDayId("");
      });
  }, [selectedActivity, selectedTripId, token]);

  const selectedCity = useMemo(
    () => tripCities.find((city) => city.id === selectedCityId) || null,
    [tripCities, selectedCityId]
  );

  useEffect(() => {
    if (!selectedCity) {
      setSelectedDayId("");
      return;
    }

    setSelectedDayId((current) => {
      if (selectedCity.days.some((day) => day.id === current)) {
        return current;
      }

      return selectedCity.days[0]?.id || "";
    });
  }, [selectedCity]);

  const handleAddToTrip = async () => {
    if (!selectedTripId || !selectedActivity) {
      return;
    }

    setIsAdding(true);
    try {
      const trip = await tripApi.getItinerary(token, selectedTripId);
      const currentCities = trip.cities || [];
      const fallbackCityId = `city-${selectedActivity.city.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      const fallbackDayId = `${fallbackCityId}-day-1`;
      const effectiveCityId = selectedCityId || currentCities[0]?.id || fallbackCityId;
      const matchedCity = currentCities.find((city) => city.id === effectiveCityId) || null;
      const effectiveDayId = selectedDayId || matchedCity?.days?.[0]?.id || fallbackDayId;
      const newActivity = {
        id: `activity-${Date.now()}`,
        title: selectedActivity.title,
        time: selectedActivity.bestTime || "10:00"
      };

      const nextCities = currentCities.length
        ? currentCities.map((city) => {
            if (city.id !== effectiveCityId) {
              return city;
            }

            const cityDays = city.days?.length
              ? city.days
              : [
                  {
                    id: fallbackDayId,
                    label: "Day 1",
                    theme: "Saved from Explore",
                    activities: []
                  }
                ];

            return {
              ...city,
              days: cityDays.map((day) => {
                if (day.id !== effectiveDayId) {
                  return day;
                }

                return {
                  ...day,
                  activities: [...(day.activities || []), newActivity]
                };
              })
            };
          })
        : [
            {
              id: fallbackCityId,
              name: selectedActivity.city,
              country: selectedActivity.country,
              days: [
                {
                  id: fallbackDayId,
                  label: "Day 1",
                  theme: "Saved from Explore",
                  activities: [newActivity]
                }
              ]
            }
          ];

      await tripApi.updateItinerary(token, selectedTripId, nextCities);
      setTripCities(nextCities);
      setSelectedCityId(nextCities[0]?.id || "");
      setSelectedDayId(nextCities[0]?.days?.[0]?.id || "");
      toast.success(`${selectedActivity.title} added to ${trips.find((tripItem) => tripItem.id === selectedTripId)?.title || "your trip"}.`);
      setSelectedActivity(null);
    } catch {
      toast.error("Failed to add activity to trip.");
    } finally {
      setIsAdding(false);
    }
  };

  const filteredActivities = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return activities.filter((activity) => {
      const matchesCategory = activeCategory === "all" || activity.category === activeCategory;
      const matchesQuery =
        !normalizedQuery ||
        activity.title.toLowerCase().includes(normalizedQuery) ||
        activity.category.toLowerCase().includes(normalizedQuery) ||
        activity.city?.toLowerCase().includes(normalizedQuery) ||
        activity.country?.toLowerCase().includes(normalizedQuery) ||
        activity.neighborhood?.toLowerCase().includes(normalizedQuery) ||
        activity.locationTags?.some((tag) => tag.toLowerCase().includes(normalizedQuery));

      return matchesCategory && matchesQuery;
    });
  }, [activities, searchQuery, activeCategory]);

  useEffect(() => {
    if (!selectedActivity) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedActivity]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-8"
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.32em] text-sky-500">Explore</p>
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl">Choose a place, view the details, and drop it into a trip.</h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
              Browse activity ideas, open a clean detail sheet, and add experiences directly into a city and day inside your itinerary.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Available ideas</p>
            <p className="mt-2 text-3xl font-semibold">{filteredActivities.length}</p>
          </div>
        </div>
      </motion.section>

      <section className="glass-panel rounded-[2rem] border border-slate-200 p-5 text-slate-900 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="w-full max-w-2xl">
            <label htmlFor="activity-search" className="text-xs uppercase tracking-[0.22em] text-slate-500">
              Search activities
            </label>
            <input
              id="activity-search"
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by title, category, city, or country"
              className="mt-2 w-full rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-300"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <FilterChip
                key={category}
                label={category}
                isActive={activeCategory === category}
                onClick={() => setActiveCategory(category)}
              />
            ))}
          </div>
        </div>
      </section>

      {error ? <div className="rounded-[1.6rem] border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-500">{error}</div> : null}

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ActivitySkeletonCard key={index} />
          ))}
        </div>
      ) : filteredActivities.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredActivities.map((activity, index) => (
            <ActivityCard key={activity.id} activity={activity} index={index} onClick={setSelectedActivity} />
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-[2rem] border border-dashed border-slate-200 p-10 text-center text-slate-900">
          <p className="text-xs uppercase tracking-[0.28em] text-sky-500">No matches</p>
          <h2 className="mt-4 text-3xl font-semibold">No activities fit that search just yet.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            Try another keyword or switch categories to surface more travel ideas.
          </p>
        </div>
      )}

      <ActivityDetailsModal
        selectedActivity={selectedActivity}
        selectedTripId={selectedTripId}
        setSelectedTripId={setSelectedTripId}
        tripCities={tripCities}
        selectedCityId={selectedCityId}
        setSelectedCityId={setSelectedCityId}
        selectedDayId={selectedDayId}
        setSelectedDayId={setSelectedDayId}
        selectedCity={selectedCity}
        trips={trips}
        isAdding={isAdding}
        onAddToTrip={handleAddToTrip}
        onClose={() => setSelectedActivity(null)}
      />
    </div>
  );
}
