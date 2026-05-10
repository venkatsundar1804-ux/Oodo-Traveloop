import { Link } from "react-router-dom";
import { formatDate } from "../utils/formatters.js";

export default function TripCard({ trip }) {
  return (
    <Link
      to={`/trips/${trip.id}`}
      className="group rounded-3xl border border-white/10 bg-slate-900/70 p-5 transition hover:-translate-y-1 hover:border-ocean/50 hover:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-mint/70">{trip.status}</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{trip.title}</h3>
          <p className="mt-1 text-sm text-white/60">{trip.destination}</p>
        </div>
        <span className="rounded-full border border-coral/30 bg-coral/10 px-3 py-1 text-xs text-coral">
          {formatDate(trip.startDate)}
        </span>
      </div>
      <p className="mt-4 line-clamp-2 text-sm text-white/70">
        {trip.description || "Start building a detailed itinerary for this adventure."}
      </p>
    </Link>
  );
}
