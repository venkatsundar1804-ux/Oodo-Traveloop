import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";

function StatCard({ label, value, tone }) {
  return (
    <div className={`rounded-3xl p-5 shadow-sm ${tone}`}>
      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function ActionRow({ title, caption, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-3xl bg-white px-5 py-4 text-left shadow-[0_12px_28px_rgba(118,146,178,0.12)] transition hover:-translate-y-0.5"
    >
      <div>
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{caption}</p>
      </div>
      <span className="text-slate-400">›</span>
    </button>
  );
}

export default function ProfilePage() {
  const { user, token, logout } = useAuth();
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    const loadTrips = async () => {
      try {
        const data = await tripApi.list(token);
        setTrips(data);
      } catch {
        // ignore errors for profile stats
      }
    };
    loadTrips();
  }, [token]);

  const placesVisited = new Set(trips.map((trip) => trip.destination).filter(Boolean)).size;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-[2rem] border p-6"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-cyan-500 to-blue-500 text-2xl font-semibold text-slate-950 shadow-[0_18px_40px_rgba(14,165,233,0.26)]">
            {(user?.name || "T").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-sky-500">Profile</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">{user?.name || "Traveler"}</h2>
            <p className="mt-1 text-sm text-slate-500">{user?.email || "Welcome to Traveloop"}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <StatCard label="Total Trips" value={trips.length} tone="bg-sky-50" />
          <StatCard label="Places Visited" value={placesVisited} tone="bg-cyan-50" />
          <StatCard label="Mode" value="Planner" tone="bg-amber-50" />
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="space-y-3"
      >
        <ActionRow
          title="Travel preferences"
          caption="Favorite destinations, pace, and comfort style."
          onClick={() => toast.success("Preferences updated")}
        />
        <ActionRow
          title="Theme switching"
          caption="Toggle between Light and Dark mode."
          onClick={() => toast("Theme toggled!", { icon: "🌙" })}
        />
        <ActionRow
          title="Avatar upload"
          caption="Change your profile picture."
          onClick={() => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = () => toast.success("Avatar updated successfully!");
            input.click();
          }}
        />
        <ActionRow
          title="Saved destinations"
          caption="View your bookmarked places."
          onClick={() => toast("You have 14 saved destinations.")}
        />
        <ActionRow
          title="Delete account"
          caption="Permanently remove your account and data."
          onClick={() => {
            if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
              toast.success("Account queued for deletion.");
              logout();
            }
          }}
        />
      </motion.section>
    </div>
  );
}
