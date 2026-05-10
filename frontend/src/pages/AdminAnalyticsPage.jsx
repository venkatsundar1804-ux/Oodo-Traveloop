import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatePanel from "../components/StatePanel.jsx";
import LoadingScreen from "../components/LoadingScreen.jsx";

const adminLinks = [
  { label: "Overview", meta: "Live KPIs" },
  { label: "User Trends", meta: "Growth signals" },
  { label: "Trip Insights", meta: "Demand patterns" },
  { label: "Activity Trends", meta: "Engagement mix" }
];

function SummaryCard({ label, value, helper, tone }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="rounded-[1.6rem] border border-white/10 bg-white/[0.04] p-5 text-white shadow-glow"
    >
      <div className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${tone}`}>{label}</div>
      <p className="mt-4 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-white/55">{helper}</p>
    </motion.div>
  );
}

export default function AdminAnalyticsPage() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await api.get("/admin/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(response.data);
      } catch (err) {
        setError("Failed to load live analytics.");
      }
    };
    loadData();
  }, [token]);

  if (error) {
    return <StatePanel tone="error" title="Analytics error" description={error} />;
  }

  if (!data) {
    return <LoadingScreen title="Loading live analytics" subtitle="Crunching real-time database metrics." />;
  }

  const { summaryCards, popularCities, topActivities, growthSeries } = data;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white md:p-8"
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.32em] text-mint/70">Admin Analytics</p>
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl">Monitor growth, demand, and traveler behavior from one panel.</h1>
            <p className="mt-4 text-sm leading-7 text-white/62 md:text-base">
              This admin dashboard highlights platform growth, trip creation patterns, destination demand,
              and the activities travelers save most often.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-5 py-4 text-white">
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">Reporting window</p>
            <p className="mt-2 text-3xl font-semibold">Q2 Snapshot</p>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="glass-panel rounded-[2rem] border border-white/10 p-5 text-white">
          <p className="text-xs uppercase tracking-[0.24em] text-white/45">Navigation</p>
          <h2 className="mt-2 text-2xl font-semibold">Admin panel</h2>
          <div className="mt-6 space-y-3">
            {adminLinks.map((link, index) => (
              <motion.div
                key={link.label}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="rounded-[1.35rem] border border-white/10 bg-white/[0.04] px-4 py-4"
              >
                <p className="font-medium text-white">{link.label}</p>
                <p className="mt-1 text-sm text-white/52">{link.meta}</p>
              </motion.div>
            ))}
          </div>
        </aside>

        <div className="space-y-6">
          <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCard key={card.label} {...card} />
            ))}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white"
            >
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">Growth analytics</p>
              <h2 className="mt-2 text-2xl font-semibold">User and trip creation trends</h2>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={growthSeries} barCategoryGap={16}>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.48)" tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.48)" tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(8,18,37,0.94)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "16px",
                        color: "#fff"
                      }}
                    />
                    <Bar dataKey="users" radius={[10, 10, 0, 0]} fill="#67e8f9" isAnimationActive animationDuration={900} />
                    <Bar dataKey="trips" radius={[10, 10, 0, 0]} fill="#fb7185" isAnimationActive animationDuration={1100} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }}
              className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white"
            >
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">Activity mix</p>
              <h2 className="mt-2 text-2xl font-semibold">Most added activities</h2>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={topActivities}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={68}
                      outerRadius={110}
                      paddingAngle={4}
                      isAnimationActive
                      animationDuration={1000}
                    >
                      {topActivities.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => `${value}%`}
                      contentStyle={{
                        background: "rgba(8,18,37,0.94)",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "16px",
                        color: "#fff"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white"
            >
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">Popular cities</p>
              <h2 className="mt-2 text-2xl font-semibold">Top destination demand</h2>
              <div className="mt-6 space-y-3">
                {popularCities.map((city, index) => (
                  <motion.div
                    key={city.city}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    className="rounded-[1.35rem] border border-white/10 bg-white/[0.04] p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold text-white">{city.city}</p>
                        <p className="text-sm text-white/52">Trips planned</p>
                      </div>
                      <p className="text-xl font-semibold text-mint">{city.trips}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white"
            >
              <p className="text-xs uppercase tracking-[0.24em] text-white/45">Analytics notes</p>
              <h2 className="mt-2 text-2xl font-semibold">Operational insights</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.35rem] border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-xs uppercase tracking-[0.22em] text-white/45">Growth pulse</p>
                  <p className="mt-3 text-lg font-semibold">User creation remains ahead of trip creation</p>
                  <p className="mt-2 text-sm leading-6 text-white/58">
                    Acquisition is strong, suggesting onboarding and first-trip conversion deserve extra optimization.
                  </p>
                </div>
                <div className="rounded-[1.35rem] border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-xs uppercase tracking-[0.22em] text-white/45">Destination trend</p>
                  <p className="mt-3 text-lg font-semibold">Asian and Southern European cities dominate</p>
                  <p className="mt-2 text-sm leading-6 text-white/58">
                    Consider more activity partnerships and budget templates for those high-demand routes.
                  </p>
                </div>
                <div className="rounded-[1.35rem] border border-white/10 bg-white/[0.04] p-5 sm:col-span-2">
                  <p className="text-xs uppercase tracking-[0.22em] text-white/45">Product readout</p>
                  <p className="mt-3 text-sm leading-7 text-white/62">
                    Food tours and museum visits lead activity saves, which suggests cultural discovery is a core traveler behavior. Budget planning and itinerary suggestions should prioritize those categories to improve engagement and repeat trip creation.
                  </p>
                </div>
              </div>
            </motion.div>
          </section>
        </div>
      </div>
    </div>
  );
}
