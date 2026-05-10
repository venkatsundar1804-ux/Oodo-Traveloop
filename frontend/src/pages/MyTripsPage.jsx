import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";
import { getAssetUrl } from "../utils/assets.js";
import { formatDateRange } from "../utils/formatters.js";

function countDestinations(destination) {
  if (!destination) {
    return 0;
  }

  return destination
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean).length;
}

function TripCard({ trip, onDelete, isDeleting }) {
  const destinationCount = useMemo(() => countDestinations(trip.destination), [trip.destination]);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      whileHover={{ y: -4 }}
      className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_48px_rgba(118,146,178,0.14)]"
    >
      <div className="relative h-56 overflow-hidden">
        {trip.coverImageUrl ? (
          <img
            src={getAssetUrl(trip.coverImageUrl)}
            alt={trip.title}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-end bg-gradient-to-br from-cyan-200 via-sky-200 to-blue-200 p-5 text-slate-950">
            <span className="rounded-full bg-white/70 px-3 py-1 text-xs uppercase tracking-[0.24em] backdrop-blur">
              New route
            </span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/90 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-slate-950">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-600">{trip.status}</p>
            <h3 className="mt-2 text-2xl font-semibold">{trip.title}</h3>
          </div>
          <div className="rounded-full bg-white/85 px-3 py-1 text-xs backdrop-blur">
            {trip.itinerary?.length || 0} days
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <p className="line-clamp-2 text-sm leading-6 text-slate-500">
          {trip.description || "Build your route with stays, ideas, must-eats, and a clean travel timeline."}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Date range</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{formatDateRange(trip.startDate, trip.endDate)}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Stops</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {destinationCount} {destinationCount === 1 ? "destination" : "destinations"}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <Link
            to={`/trips/${trip.id}/edit`}
            className="rounded-full bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
          >
            Edit
          </Link>
          <button
            onClick={() => onDelete(trip.id)}
            disabled={isDeleting}
            className="rounded-full bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-500 transition hover:bg-rose-100 disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
          <Link
            to={`/trips/${trip.id}`}
            className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-3 text-center text-sm font-semibold text-slate-950 shadow-[0_14px_30px_rgba(14,165,233,0.2)]"
          >
            Open
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function MyTripsPage() {
  const { token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingTripId, setDeletingTripId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadTrips = async () => {
      try {
        setError("");
        const data = await tripApi.list(token);
        setTrips(data);
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load trips.";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTrips();
  }, [token]);

  const handleDelete = async (tripId) => {
    setDeletingTripId(tripId);

    try {
      await tripApi.remove(token, tripId);
      setTrips((current) => current.filter((trip) => trip.id !== tripId));
      toast.success("Trip removed from your workspace.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to delete this trip.";
      setError(message);
      toast.error(message);
    } finally {
      setDeletingTripId("");
    }
  };

  const filteredTrips = useMemo(() => {
    return trips.filter(trip => 
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      trip.destination?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [trips, searchQuery]);

  const upcomingTrips = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return filteredTrips.filter((trip) => new Date(trip.endDate) >= today);
  }, [filteredTrips]);

  const pastTrips = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return filteredTrips.filter((trip) => new Date(trip.endDate) < today);
  }, [filteredTrips]);

  if (isLoading) {
    return <LoadingScreen title="Loading your trips" subtitle="Bringing routes and destination visuals into view." />;
  }



  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-32">
      <section className="glass-panel rounded-[2rem] border p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sky-500">Trips</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">Every plan in one swipeable board</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              Browse cover-rich trip cards, jump into details, update dates, or remove old routes with one tap.
            </p>
          </div>
          <Link
            to="/trips/new"
            className="inline-flex rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_16px_32px_rgba(14,165,233,0.2)]"
          >
            New trip
          </Link>
        </div>
        
        {trips.length > 0 && (
          <div className="mt-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by trip name or destination..."
              className="w-full rounded-[1.2rem] bg-slate-50 px-5 py-3 text-sm outline-none transition focus:ring-2 focus:ring-sky-200"
            />
          </div>
        )}
      </section>

      {error ? <StatePanel tone="error" eyebrow="Trips" title="Trip list unavailable" description={error} /> : null}

      {trips.length === 0 ? (
        <StatePanel
          eyebrow="No trips yet"
          title="Your first destination starts here"
          description="Create your first trip to unlock itinerary planning, journals, visuals, and shareable routes."
          action={
            <Link
              to="/trips/new"
              className="inline-flex rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950"
            >
              Create trip
            </Link>
          }
        />
      ) : (
        <div className="space-y-10">
          {upcomingTrips.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold text-slate-900 mb-5">Upcoming Trips</h2>
              <AnimatePresence mode="popLayout">
                <div className="grid gap-5 lg:grid-cols-2">
                  {upcomingTrips.map((trip) => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      onDelete={handleDelete}
                      isDeleting={deletingTripId === trip.id}
                    />
                  ))}
                </div>
              </AnimatePresence>
            </section>
          )}

          {pastTrips.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold text-slate-900 mb-5">Past Trips</h2>
              <AnimatePresence mode="popLayout">
                <div className="grid gap-5 lg:grid-cols-2">
                  {pastTrips.map((trip) => (
                    <TripCard
                      key={trip.id}
                      trip={trip}
                      onDelete={handleDelete}
                      isDeleting={deletingTripId === trip.id}
                    />
                  ))}
                </div>
              </AnimatePresence>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
