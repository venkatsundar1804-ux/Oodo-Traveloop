import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";
import { getAssetUrl } from "../utils/assets.js";
import { formatDate } from "../utils/formatters.js";

function DetailPill({ label, value }) {
  return (
    <div className="rounded-3xl bg-white/90 p-4 shadow-[0_14px_32px_rgba(118,146,178,0.12)]">
      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function ActivityPill({ activity }) {
  return (
    <div className="rounded-[1rem] bg-slate-50 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.2em] text-sky-500">{activity.time || "12:00"}</p>
      <p className="mt-2 text-sm font-medium text-slate-900">{activity.title || "Untitled activity"}</p>
    </div>
  );
}

function ItineraryTimeline({ cities, legacyItinerary }) {
  if (!cities.length && !legacyItinerary.length) {
    return (
      <div className="rounded-[2rem] bg-white p-6 text-sm text-slate-500 shadow-[0_18px_40px_rgba(118,146,178,0.12)]">
        No itinerary entries yet. Start adding day-by-day plans in the builder flow.
      </div>
    );
  }

  if (cities.length) {
    return (
      <div className="space-y-5">
        {cities.map((city, cityIndex) => (
          <motion.section
            key={city.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: cityIndex * 0.06 }}
            className="rounded-[2rem] bg-white p-5 shadow-[0_18px_40px_rgba(118,146,178,0.12)]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-sky-500">Stop {cityIndex + 1}</p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">{city.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{city.country}</p>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
                {city.days.length} days
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {city.days.map((day) => (
                <div key={day.id} className="rounded-[1.4rem] border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{day.label}</p>
                      <p className="mt-1 text-sm text-slate-500">{day.theme || "No theme added yet."}</p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs text-slate-500">
                      {day.activities.length} activities
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {day.activities.length ? (
                      day.activities.map((activity) => <ActivityPill key={activity.id} activity={activity} />)
                    ) : (
                      <div className="rounded-[1rem] border border-dashed border-slate-200 bg-white px-4 py-4 text-sm text-slate-500">
                        No activities saved for this day yet.
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {legacyItinerary.map((day, index) => (
        <motion.div
          key={day.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06 }}
          className="relative overflow-hidden rounded-[2rem] bg-white p-5 shadow-[0_18px_40px_rgba(118,146,178,0.12)]"
        >
          <div className="absolute left-5 top-0 h-full w-px bg-slate-200" />
          <div className="relative pl-8">
            <div className="absolute left-[-0.18rem] top-1.5 h-3.5 w-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500" />
            <p className="text-xs uppercase tracking-[0.22em] text-sky-500">Day {index + 1}</p>
            <h4 className="mt-2 text-lg font-semibold text-slate-900">{formatDate(day.date)}</h4>
            <p className="mt-3 text-sm leading-6 text-slate-500">{day.notes || "No notes yet."}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function TripDetailsPage() {
  const { tripId } = useParams();
  const { token } = useAuth();
  const [trip, setTrip] = useState(null);
  const [itineraryCities, setItineraryCities] = useState([]);
  const [error, setError] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    const loadTrip = async () => {
      try {
        setError("");
        const [tripData, itineraryData] = await Promise.all([
          tripApi.getById(token, tripId),
          tripApi.getItinerary(token, tripId)
        ]);
        setTrip(tripData);
        setItineraryCities(itineraryData?.cities || []);
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load trip.";
        setError(message);
        toast.error(message);
      }
    };

    loadTrip();
  }, [token, tripId]);

  if (error) {
    return <StatePanel tone="error" eyebrow="Trip details" title="Trip could not be loaded" description={error} />;
  }

  if (!trip) {
    return <LoadingScreen title="Loading trip" subtitle="Gathering visuals, timeline, and sharing tools." />;
  }

  const tripBudgetValue =
    trip.budget && typeof trip.budget === "object"
      ? Number(trip.budget.totalBudget || 0)
      : Number(trip.budget || 0);

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/shared/${trip.shareToken}`);
      setShareMessage("Shared itinerary URL copied.");
      toast.success("Shared itinerary URL copied.");
    } catch {
      setShareMessage("Unable to copy the shared itinerary URL.");
      toast.error("Unable to copy the shared itinerary URL.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <Link to="/trips" className="text-sm font-semibold text-sky-600">
        Back to trips
      </Link>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_60px_rgba(118,146,178,0.14)]"
      >
        <div className="relative h-72 overflow-hidden sm:h-96">
          {trip.coverImageUrl ? (
            <img src={getAssetUrl(trip.coverImageUrl)} alt={trip.title} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-cyan-100 via-sky-100 to-blue-200" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-white/96 via-white/36 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-slate-950 sm:p-8">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-600">{trip.status}</p>
            <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">{trip.title}</h1>
            <p className="mt-3 text-sm text-slate-700 sm:text-base">{trip.destination}</p>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <DetailPill label="Start" value={formatDate(trip.startDate)} />
            <DetailPill label="End" value={formatDate(trip.endDate)} />
            <DetailPill label="Budget" value={`$${tripBudgetValue.toFixed(2)}`} />
          </div>

          <p className="text-sm leading-7 text-slate-500">
            {trip.description || "No trip description added yet. Use this space to capture the mood, goals, and must-do moments for this trip."}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to={`/activities?tripId=${tripId}`}
              className="inline-flex rounded-full bg-gradient-to-r from-amber-400 to-rose-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_16px_32px_rgba(251,191,36,0.24)]"
            >
              Add places from explore
            </Link>
            <Link
              to={`/itinerary-builder?tripId=${tripId}`}
              className="inline-flex rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_16px_32px_rgba(14,165,233,0.2)]"
            >
              Open itinerary builder
            </Link>
            <Link
              to={`/trips/${tripId}/journal`}
              className="inline-flex rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              Open journal
            </Link>
            <button
              onClick={copyShareUrl}
              className="inline-flex rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              Copy share link
            </button>
          </div>

          {shareMessage ? <p className="text-sm text-teal-600">{shareMessage}</p> : null}
        </div>
      </motion.section>

      <section className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-slate-400">Itinerary timeline</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">Trip flow</h2>
        </div>
        <ItineraryTimeline cities={itineraryCities} legacyItinerary={trip.itinerary || []} />
      </section>
    </div>
  );
}
