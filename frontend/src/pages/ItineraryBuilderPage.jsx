import { useEffect, useMemo, useState } from "react";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";
import { useItineraryBuilderStore } from "../store/itineraryBuilderStore.js";

function SortableCityCard({ city, index, isSelected, onSelect }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: city.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <motion.button
      ref={setNodeRef}
      style={style}
      layout
      onClick={() => onSelect(city.id)}
      className={`w-full rounded-[1.5rem] border p-4 text-left transition ${
        isSelected
          ? "border-sky-200 bg-sky-50 shadow-[0_16px_36px_rgba(14,165,233,0.12)]"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Stop {index + 1}</p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">{city.name}</h3>
          <p className="mt-1 text-sm text-slate-500">{city.country}</p>
        </div>
        <div
          {...attributes}
          {...listeners}
          className="rounded-2xl bg-slate-100 px-3 py-2 text-slate-500"
          aria-label={`Drag ${city.name}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
            <path strokeLinecap="round" d="M8 7h8M8 12h8M8 17h8" />
          </svg>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
        <span>{city.days.length} planned days</span>
        <span>{city.days.reduce((count, day) => count + day.activities.length, 0)} activities</span>
      </div>
    </motion.button>
  );
}

function ActivityRow({ activity, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="flex gap-4 rounded-[1.2rem] bg-slate-50 px-4 py-4"
    >
      <div className="flex min-w-20 flex-col">
        <span className="text-xs uppercase tracking-[0.22em] text-sky-500">Time</span>
        <span className="mt-2 text-sm font-medium text-slate-900">{activity.time}</span>
      </div>
      <div className="h-auto w-px bg-slate-200" />
      <div>
        <span className="text-xs uppercase tracking-[0.22em] text-slate-400">Activity</span>
        <p className="mt-2 text-sm leading-6 text-slate-700">{activity.title}</p>
      </div>
    </motion.div>
  );
}

function DayTimelineCard({ cityId, day, dayIndex, onAddActivity }) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("12:00");

  const submitActivity = (event) => {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    onAddActivity(cityId, day.id, {
      title: title.trim(),
      time
    });
    setTitle("");
    setTime("12:00");
  };

  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-[1.9rem] bg-white p-5 shadow-[0_18px_42px_rgba(118,146,178,0.12)] md:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-sky-500">{day.label}</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">Chapter {dayIndex + 1}</h3>
          <p className="mt-2 text-sm text-slate-500">{day.theme}</p>
        </div>
        <div className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
          {day.activities.length} activities
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {day.activities.length ? (
          day.activities.map((activity, index) => <ActivityRow key={activity.id} activity={activity} index={index} />)
        ) : (
          <div className="rounded-[1.2rem] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
            No activities yet. Start building this day below.
          </div>
        )}
      </div>

      <form onSubmit={submitActivity} className="mt-6 grid gap-3 lg:grid-cols-[140px_1fr_auto]">
        <input
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          className="rounded-[1.1rem] bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
        />
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add an activity for this day"
          className="rounded-[1.1rem] bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
        />
        <button
          type="submit"
          className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105"
        >
          Add activity
        </button>
      </form>
    </motion.section>
  );
}

export default function ItineraryBuilderPage() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const {
    cities,
    selectedCityId,
    selectCity,
    reorderCities,
    addCity,
    addDayToCity,
    addActivityToDay,
    replaceCities
  } = useItineraryBuilderStore();
  const [trips, setTrips] = useState([]);
  const [activeTripId, setActiveTripId] = useState("");
  const [cityForm, setCityForm] = useState({ name: "", country: "" });
  const [dayTheme, setDayTheme] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingItinerary, setIsLoadingItinerary] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const requestedTripId = searchParams.get("tripId") || "";

  const selectedCity = useMemo(
    () => cities.find((city) => city.id === selectedCityId) || cities[0] || null,
    [cities, selectedCityId]
  );

  const activeTrip = useMemo(
    () => trips.find((trip) => trip.id === activeTripId) || null,
    [trips, activeTripId]
  );

  const totalActivities = useMemo(
    () => cities.reduce((count, city) => count + city.days.reduce((sum, day) => sum + day.activities.length, 0), 0),
    [cities]
  );

  useEffect(() => {
    const loadTrips = async () => {
      try {
        setError("");
        const data = await tripApi.list(token);
        setTrips(data);
        const preferredTripId = data.find((trip) => trip.id === requestedTripId)?.id || data[0]?.id || "";
        setActiveTripId(preferredTripId);
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load trips.";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTrips();
  }, [requestedTripId, token]);

  useEffect(() => {
    if (!activeTripId) {
      replaceCities([]);
      return;
    }

    const loadItinerary = async () => {
      try {
        setIsLoadingItinerary(true);
        setError("");
        const data = await tripApi.getItinerary(token, activeTripId);
        replaceCities(data.cities || []);
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load itinerary.";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoadingItinerary(false);
      }
    };

    loadItinerary();
  }, [activeTripId, replaceCities, token]);

  const onDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = cities.findIndex((city) => city.id === active.id);
    const newIndex = cities.findIndex((city) => city.id === over.id);
    reorderCities(arrayMove(cities, oldIndex, newIndex));
  };

  const submitCity = (event) => {
    event.preventDefault();

    if (!cityForm.name.trim() || !cityForm.country.trim()) {
      return;
    }

    addCity({
      name: cityForm.name.trim(),
      country: cityForm.country.trim()
    });
    setCityForm({ name: "", country: "" });
  };

  const submitDay = (event) => {
    event.preventDefault();

    if (!selectedCity) {
      return;
    }

    addDayToCity(selectedCity.id, dayTheme.trim());
    setDayTheme("");
  };

  const saveItinerary = async () => {
    if (!activeTripId) {
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      await tripApi.updateItinerary(token, activeTripId, cities);
      toast.success("Itinerary saved to trip.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to save itinerary.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen title="Loading itinerary builder" subtitle="Pulling in trips and saved timelines." />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel rounded-[2rem] border p-6 md:p-8"
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.32em] text-sky-500">Itinerary Builder</p>
            <h1 className="mt-4 text-4xl font-semibold text-slate-900 md:text-5xl">
              Build city-by-city plans and save them to a real trip.
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-500 md:text-base">
              Pick a trip, reorder stops, add day themes, and stack activities into a persisted route timeline.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.4rem] bg-white px-5 py-4 shadow-[0_14px_30px_rgba(118,146,178,0.12)]">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">City stops</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{cities.length}</p>
            </div>
            <div className="rounded-[1.4rem] bg-white px-5 py-4 shadow-[0_14px_30px_rgba(118,146,178,0.12)]">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Planned days</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{cities.reduce((sum, city) => sum + city.days.length, 0)}</p>
            </div>
            <div className="rounded-[1.4rem] bg-white px-5 py-4 shadow-[0_14px_30px_rgba(118,146,178,0.12)]">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Activities</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{totalActivities}</p>
            </div>
          </div>
        </div>
      </motion.section>

      {error ? <StatePanel tone="error" eyebrow="Itinerary" title="Builder issue" description={error} /> : null}

      <section className="glass-panel rounded-[2rem] border p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Connected trip</p>
            <select
              value={activeTripId}
              onChange={(event) => setActiveTripId(event.target.value)}
              className="mt-2 w-full rounded-3xl bg-white px-4 py-3 text-slate-900 outline-none ring-0 shadow-[0_12px_28px_rgba(118,146,178,0.1)] focus:ring-2 focus:ring-sky-200"
            >
              {trips.length ? (
                trips.map((trip) => (
                  <option key={trip.id} value={trip.id}>
                    {trip.title}
                  </option>
                ))
              ) : (
                <option value="">No trips available</option>
              )}
            </select>
          </div>

          <button
            type="button"
            onClick={saveItinerary}
            disabled={!activeTripId || isSaving}
            className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105 disabled:opacity-60 lg:self-end"
          >
            {isSaving ? "Saving..." : "Save itinerary"}
          </button>
        </div>

        {activeTrip ? (
          <p className="mt-3 text-sm text-slate-500">
            Saving changes into <span className="font-semibold text-slate-900">{activeTrip.title}</span>.
          </p>
        ) : null}
      </section>

      {isLoadingItinerary ? (
        <LoadingScreen title="Loading itinerary" subtitle="Syncing day plans from the selected trip." />
      ) : !activeTripId ? (
        <StatePanel
          eyebrow="No trip selected"
          title="Create a trip first"
          description="The builder now saves directly into a trip, so start by creating or selecting one."
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)_320px]">
          <aside className="glass-panel rounded-[2rem] border p-5 text-slate-900">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Route stops</p>
                <h2 className="mt-2 text-2xl font-semibold">City order</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">Drag to reorder</span>
            </div>

            <form onSubmit={submitCity} className="mt-5 space-y-3">
              <input
                type="text"
                value={cityForm.name}
                onChange={(event) => setCityForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="City name"
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
              />
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input
                  type="text"
                  value={cityForm.country}
                  onChange={(event) => setCityForm((current) => ({ ...current, country: event.target.value }))}
                  placeholder="Country"
                  className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                />
                <button
                  type="submit"
                  className="rounded-full bg-gradient-to-r from-amber-400 to-rose-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105"
                >
                  Add city
                </button>
              </div>
            </form>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={cities.map((city) => city.id)} strategy={verticalListSortingStrategy}>
                <div className="mt-5 space-y-3">
                  {cities.map((city, index) => (
                    <SortableCityCard
                      key={city.id}
                      city={city}
                      index={index}
                      isSelected={city.id === selectedCity?.id}
                      onSelect={selectCity}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </aside>

          <main className="space-y-5">
            <motion.section
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel rounded-[2rem] border p-6 text-slate-900"
            >
              {selectedCity ? (
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.26em] text-sky-500">Selected city</p>
                    <h2 className="mt-3 text-4xl font-semibold">{selectedCity.name}</h2>
                    <p className="mt-2 text-lg text-slate-500">{selectedCity.country}</p>
                  </div>
                  <form onSubmit={submitDay} className="grid gap-3 sm:grid-cols-[1fr_auto]">
                    <input
                      type="text"
                      value={dayTheme}
                      onChange={(event) => setDayTheme(event.target.value)}
                      placeholder="Add a day theme, like Food crawl and markets"
                      className="min-w-0 rounded-[1.1rem] bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200 sm:min-w-72"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105"
                    >
                      Add day
                    </button>
                  </form>
                </div>
              ) : (
                <p className="text-slate-500">Add your first city stop to begin planning.</p>
              )}
            </motion.section>

            <div className="space-y-4">
              {selectedCity?.days.map((day, index) => (
                <DayTimelineCard
                  key={day.id}
                  cityId={selectedCity.id}
                  day={day}
                  dayIndex={index}
                  onAddActivity={addActivityToDay}
                />
              ))}
            </div>
          </main>

          <aside className="glass-panel rounded-[2rem] border p-5 text-slate-900">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Planning summary</p>
            <h2 className="mt-2 text-2xl font-semibold">Timeline snapshot</h2>

            <div className="mt-5 space-y-4">
              {cities.map((city, cityIndex) => (
                <div key={city.id} className="rounded-[1.5rem] bg-white p-4 shadow-[0_14px_30px_rgba(118,146,178,0.12)]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-sky-500">Stop {cityIndex + 1}</p>
                      <h3 className="mt-2 text-lg font-semibold">{city.name}</h3>
                      <p className="text-sm text-slate-500">{city.country}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">{city.days.length} days</span>
                  </div>
                  <div className="mt-4 space-y-2">
                    {city.days.map((day) => (
                      <div key={day.id} className="rounded-[1rem] bg-slate-50 px-3 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-slate-900">{day.label}</p>
                          <span className="text-xs text-slate-400">{day.activities.length} items</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{day.theme}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
