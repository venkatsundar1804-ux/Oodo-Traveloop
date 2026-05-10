import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";
import { formatDateRange } from "../utils/formatters.js";
import { getAssetUrl } from "../utils/assets.js";

const featuredDestinations = [
  {
    city: "Santorini",
    country: "Greece",
    caption: "Cliffside sunsets and blue-domed mornings",
    theme: "from-cyan-100 via-sky-100 to-blue-200",
    estimatedBudget: 2500
  },
  {
    city: "Kyoto",
    country: "Japan",
    caption: "Temple walks, tea alleys, and slow evenings",
    theme: "from-teal-100 via-emerald-100 to-cyan-200",
    estimatedBudget: 3200
  },
  {
    city: "Marrakech",
    country: "Morocco",
    caption: "Riads, souks, and warm desert color",
    theme: "from-amber-100 via-orange-100 to-rose-200",
    estimatedBudget: 1500
  },
  {
    city: "Bali",
    country: "Indonesia",
    caption: "Lush jungles, rice terraces, and beaches",
    theme: "from-lime-100 via-green-100 to-emerald-200",
    estimatedBudget: 1200
  },
  {
    city: "Reykjavik",
    country: "Iceland",
    caption: "Glaciers, hot springs, and auroras",
    theme: "from-slate-100 via-sky-100 to-indigo-200",
    estimatedBudget: 3800
  },
  {
    city: "Barcelona",
    country: "Spain",
    caption: "Tapas, architecture, and Mediterranean sun",
    theme: "from-yellow-100 via-orange-100 to-red-200",
    estimatedBudget: 2200
  },
  {
    city: "Banff",
    country: "Canada",
    caption: "Crystal lakes and snow-capped peaks",
    theme: "from-sky-100 via-blue-100 to-indigo-200",
    estimatedBudget: 2800
  },
  {
    city: "Hoi An",
    country: "Vietnam",
    caption: "Lantern-lit streets and riverside charm",
    theme: "from-yellow-100 via-amber-100 to-orange-200",
    estimatedBudget: 900
  }
];

function SearchBar({ budgetQuery, setBudgetQuery }) {
  return (
    <div className="glass-panel flex items-center rounded-3xl border px-4 py-3 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-sky-200 hover:shadow-md">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-5 w-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div className="ml-3 min-w-0 flex-1">
        <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Budget Finder</p>
        <input
          type="number"
          min="0"
          value={budgetQuery}
          onChange={(e) => setBudgetQuery(e.target.value)}
          placeholder="Enter your max budget (e.g. 2000)"
          className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
    </div>
  );
}

function HeroCard({ item, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -4 }}
      className={`relative min-w-[280px] snap-start overflow-hidden rounded-[2rem] bg-gradient-to-br ${item.theme} p-6 text-slate-950 shadow-[0_24px_60px_rgba(14,165,233,0.16)]`}
    >
      <Link to="/activities" className="absolute inset-0 z-10 block" aria-label={`Explore ${item.city}`}></Link>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.5),transparent_30%)] pointer-events-none" />
      <div className="relative z-0 pointer-events-none">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-600">{item.country}</p>
        <h3 className="mt-3 text-3xl font-semibold">{item.city}</h3>
        <p className="mt-1 text-sm font-medium text-slate-700">Est. Budget: ${item.estimatedBudget}</p>
        <p className="mt-2 max-w-[15rem] text-sm leading-6 text-slate-700">{item.caption}</p>
        <span className="mt-5 inline-block rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-slate-950 backdrop-blur transition hover:bg-white pointer-events-auto relative z-20">
          Explore
        </span>
      </div>
    </motion.article>
  );
}

function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <p className="text-xs uppercase tracking-[0.26em] text-slate-400">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function UpcomingTripCard({ trip, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.06 }}
      whileHover={{ y: -2 }}
    >
      <Link to={`/trips/${trip.id}`} className="block rounded-[2rem] bg-white p-4 shadow-[0_18px_40px_rgba(118,146,178,0.12)] transition hover:shadow-lg">
        <div className="flex items-center gap-4">
          {trip.coverImageUrl ? (
            <img
              src={getAssetUrl(trip.coverImageUrl)}
              alt={trip.title}
              className="h-24 w-24 rounded-[1.5rem] object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-end rounded-[1.5rem] bg-gradient-to-br from-cyan-200 to-blue-200 p-3 text-slate-950">
              <span className="rounded-full bg-white/70 px-2 py-1 text-[10px] uppercase tracking-[0.22em]">Trip</span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-[0.24em] text-sky-500">{trip.status}</p>
            <h3 className="mt-2 truncate text-lg font-semibold text-slate-900">{trip.title}</h3>
            <p className="mt-1 truncate text-sm text-slate-500">{trip.destination}</p>
            <p className="mt-3 text-sm text-slate-600">{formatDateRange(trip.startDate, trip.endDate)}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function BudgetCard({ label, value, helper, tone }) {
  return (
    <div className={`rounded-[2rem] p-5 shadow-[0_18px_40px_rgba(118,146,178,0.12)] ${tone}`}>
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [budgetQuery, setBudgetQuery] = useState("");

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

  const totalBudget = useMemo(
    () => trips.reduce((sum, trip) => sum + Number(trip.budget?.totalBudget || trip.budget || 0), 0),
    [trips]
  );
  const upcomingTrips = useMemo(
    () => trips.filter((trip) => new Date(trip.endDate) >= new Date()),
    [trips]
  );

  const filteredDestinations = useMemo(() => {
    if (!budgetQuery) return featuredDestinations;
    const maxBudget = parseFloat(budgetQuery);
    if (isNaN(maxBudget)) return featuredDestinations;
    return featuredDestinations.filter(dest => dest.estimatedBudget <= maxBudget);
  }, [budgetQuery]);

  if (isLoading) {
    return <LoadingScreen title="Loading your travel dashboard" subtitle="Pulling in routes, budgets, and destinations." />;
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel overflow-hidden rounded-[2rem] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-sky-500">Welcome back</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">
                {user?.name ? `${user.name}, ready to travel?` : "Ready to travel?"}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
                Build itineraries, browse destinations, and keep every trip in one clean mobile-first workspace.
              </p>
            </div>

            <div className="hidden rounded-3xl bg-white/80 px-4 py-3 text-right shadow-[0_14px_30px_rgba(118,146,178,0.12)] sm:block">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Upcoming</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{upcomingTrips.length}</p>
            </div>
          </div>

          <SearchBar budgetQuery={budgetQuery} setBudgetQuery={setBudgetQuery} />

          <div className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
            {filteredDestinations.length > 0 ? (
              filteredDestinations.map((item, index) => (
                <HeroCard key={item.city} item={item} index={index} />
              ))
            ) : (
              <div className="w-full rounded-[2rem] border border-dashed border-slate-300 p-8 text-center text-slate-500">
                No featured destinations found under ${budgetQuery}.
              </div>
            )}
          </div>
        </div>
      </motion.section>

      {error ? <StatePanel tone="error" eyebrow="Dashboard" title="Trip data is unavailable" description={error} /> : null}

      <section className="space-y-4">
        <SectionTitle
          eyebrow="Upcoming trips"
          title="Your next departures"
          action={
            <Link to="/trips" className="text-sm font-semibold text-sky-600">
              View all
            </Link>
          }
        />

        {upcomingTrips.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {upcomingTrips.slice(0, 4).map((trip, index) => (
              <UpcomingTripCard key={trip.id} trip={trip} index={index} />
            ))}
          </div>
        ) : (
          <StatePanel
            eyebrow="No upcoming trips"
            title="Start with a destination"
            description="Add your first trip to unlock itineraries, journals, and travel budgets."
            action={
              <Link
                to="/trips/new"
                className="inline-flex rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_16px_32px_rgba(14,165,233,0.22)]"
              >
                Create trip
              </Link>
            }
          />
        )}
      </section>

      <section className="space-y-4">
        <SectionTitle eyebrow="Budget overview" title="Keep your travel spend in view" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <BudgetCard
            label="Total budget"
            value={`$${totalBudget.toFixed(0)}`}
            helper="Combined spend across all saved trips."
            tone="bg-white"
          />
          <BudgetCard
            label="Average trip"
            value={`$${(trips.length ? totalBudget / trips.length : 0).toFixed(0)}`}
            helper="A quick benchmark for your current planning style."
            tone="bg-cyan-50"
          />
          <BudgetCard
            label="Trips saved"
            value={String(trips.length)}
            helper="Trips currently living in your workspace."
            tone="bg-amber-50"
          />
        </div>
      </section>
    </div>
  );
}
