import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { publicTripApi } from "../services/publicTrips.js";
import { getAssetUrl } from "../utils/assets.js";
import { formatDate, formatDateRange } from "../utils/formatters.js";

export default function PublicSharedItineraryPage() {
  const { shareToken } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCopying, setIsCopying] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    const loadSharedTrip = async () => {
      try {
        setError("");
        const data = await publicTripApi.getByShareToken(shareToken);
        setTrip(data);
        document.title = `${data.title} | Traveloop Shared Itinerary`;
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load shared itinerary.";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadSharedTrip();

    return () => {
      document.title = "Traveloop";
    };
  }, [shareToken]);

  const totalDays = useMemo(() => trip?.itinerary?.length || 0, [trip]);

  const handleCopyTrip = async () => {
    if (!token) {
      toast("Log in to save this itinerary into your own workspace.", { icon: "✈️" });
      navigate("/login");
      return;
    }

    setIsCopying(true);
    setCopyMessage("");

    try {
      const copiedTrip = await publicTripApi.copyToMyTrips(token, shareToken);
      setCopyMessage("Trip copied to your account.");
       toast.success("Trip copied to your workspace.");
      navigate(`/trips/${copiedTrip.id}`);
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to copy this trip.";
      setCopyMessage(message);
      toast.error(message);
    } finally {
      setIsCopying(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen title="Loading shared itinerary" subtitle="Preparing the public trip view and timeline." />;
  }

  if (error || !trip) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
        <div className="mx-auto max-w-4xl">
          <StatePanel
            tone="error"
            eyebrow="Shared trip"
            title="Shared itinerary unavailable"
            description={error || "Shared itinerary not found."}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.18),transparent_28%),linear-gradient(180deg,#06101f_0%,#0a1427_52%,#07111f_100%)] px-4 py-6 text-white sm:px-6 md:py-10">
      <article className="mx-auto max-w-6xl space-y-7">
        <header className="glass-panel overflow-hidden rounded-[2rem] border border-white/10">
          {trip.coverImageUrl ? (
            <div className="relative h-72 overflow-hidden md:h-[28rem]">
              <img
                src={getAssetUrl(trip.coverImageUrl)}
                alt={trip.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                <p className="text-xs uppercase tracking-[0.32em] text-mint/70">Shared itinerary</p>
                <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">{trip.title}</h1>
                <p className="mt-4 max-w-3xl text-sm leading-7 text-white/70 md:text-base">
                  {trip.description || "A read-only shared travel plan from Traveloop."}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-ocean/20 via-slate-900/80 to-coral/10 p-8 md:p-10">
              <p className="text-xs uppercase tracking-[0.32em] text-mint/70">Shared itinerary</p>
              <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">{trip.title}</h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-white/70 md:text-base">
                {trip.description || "A read-only shared travel plan from Traveloop."}
              </p>
            </div>
          )}
        </header>

        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="glass-panel rounded-[1.7rem] border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">Destination</p>
            <p className="mt-3 text-2xl font-semibold">{trip.destination}</p>
          </div>
          <div className="glass-panel rounded-[1.7rem] border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">Trip window</p>
            <p className="mt-3 text-lg font-semibold">{formatDateRange(trip.startDate, trip.endDate)}</p>
          </div>
          <div className="glass-panel rounded-[1.7rem] border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">Timeline days</p>
            <p className="mt-3 text-2xl font-semibold">{totalDays}</p>
          </div>
          <div className="glass-panel rounded-[1.7rem] border border-white/10 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">Copy this trip</p>
            <button
              onClick={handleCopyTrip}
              disabled={isCopying}
              className="mt-3 rounded-full bg-gradient-to-r from-ocean to-mint px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
            >
              {isCopying ? "Copying..." : "Copy Trip"}
            </button>
          </div>
        </section>

        {copyMessage ? (
          <div className="rounded-[1.4rem] border border-white/10 bg-white/[0.04] px-5 py-4 text-sm text-white/72">
            {copyMessage}
          </div>
        ) : null}

        <section className="glass-panel rounded-[2rem] border border-white/10 p-6 md:p-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">Timeline view</p>
              <h2 className="mt-2 text-3xl font-semibold">Trip itinerary</h2>
            </div>
            <Link to="/" className="text-sm text-mint">
              Plan with Traveloop
            </Link>
          </div>

          <div className="mt-8 space-y-5">
            {trip.itinerary.length ? (
              trip.itinerary.map((day, index) => (
                <motion.section
                  key={day.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="relative rounded-[1.8rem] border border-white/10 bg-white/[0.04] p-5 md:p-6"
                >
                  <div className="absolute left-6 top-20 hidden h-[calc(100%-5rem)] w-px bg-gradient-to-b from-mint/50 to-transparent md:block" />
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-coral/75">Day {index + 1}</p>
                      <time className="mt-2 block text-2xl font-semibold">{formatDate(day.date)}</time>
                    </div>
                    <div className="rounded-full border border-white/10 bg-slate-950/45 px-4 py-2 text-sm text-white/70">
                      Read-only shared view
                    </div>
                  </div>
                  <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-white/75">
                    {day.notes || "No notes were added for this day."}
                  </p>
                </motion.section>
              ))
            ) : (
              <div className="rounded-[1.8rem] border border-dashed border-white/10 bg-white/[0.03] p-10 text-center text-white/60">
                This shared trip does not have itinerary entries yet.
              </div>
            )}
          </div>
        </section>
      </article>
    </main>
  );
}
