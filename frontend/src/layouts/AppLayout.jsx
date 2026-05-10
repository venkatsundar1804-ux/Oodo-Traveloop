import { useEffect, useMemo } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import PageTransition from "../components/PageTransition.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { setAuthHeader } from "../services/api.js";

const navigation = [
  {
    label: "Home",
    href: "/",
    icon: "M3 10.5 12 3l9 7.5V21a.75.75 0 0 1-.75.75h-4.5A.75.75 0 0 1 15 21v-4.5a.75.75 0 0 0-.75-.75h-4.5a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75h-4.5A.75.75 0 0 1 3 21V10.5Z"
  },
  {
    label: "Trips",
    href: "/trips",
    icon: "M4.5 7.5h15m-15 4.5h15m-15 4.5H12"
  },
  {
    label: "Explore",
    href: "/activities",
    icon: "M10.5 18a7.5 7.5 0 1 1 5.303-2.197L21 21"
  },
  {
    label: "Budget",
    href: "/budgets",
    icon: "M12 3v18m4.5-13.5c0-1.657-2.015-3-4.5-3s-4.5 1.343-4.5 3 2.015 3 4.5 3 4.5 1.343 4.5 3-2.015 3-4.5 3-4.5-1.343-4.5-3"
  },
  {
    label: "Profile",
    href: "/profile",
    icon: "M12 12a4.125 4.125 0 1 0 0-8.25 4.125 4.125 0 0 0 0 8.25Zm-7.5 8.25a7.5 7.5 0 0 1 15 0"
  }
];

function NavIcon({ path, active = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`h-5 w-5 ${active ? "scale-105" : ""}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

function HeaderBadge({ children }) {
  return (
    <div className="rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-xs font-medium text-slate-500 shadow-[0_12px_28px_rgba(118,146,178,0.12)] backdrop-blur">
      {children}
    </div>
  );
}

export default function AppLayout() {
  const { token, logout, user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setAuthHeader(token);
  }, [token]);

  const currentNav = useMemo(
    () =>
      navigation.find((item) => {
        if (item.href === "/") {
          return location.pathname === "/";
        }

        return location.pathname.startsWith(item.href);
      }) || navigation[0],
    [location.pathname]
  );

  return (
    <div className="relative min-h-screen overflow-hidden pb-28 md:pb-10">
      <div className="pointer-events-none absolute inset-0 opacity-90">
        <div className="absolute left-[-5rem] top-8 h-52 w-52 rounded-full bg-sky-200/80 blur-3xl" />
        <div className="absolute right-[-4rem] top-28 h-60 w-60 rounded-full bg-cyan-100/80 blur-3xl" />
        <div className="absolute bottom-10 left-[18%] h-44 w-44 rounded-full bg-amber-100/70 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pt-4 sm:px-6">
        <header className="sticky top-0 z-20 mb-5">
          <div className="glass-panel flex items-center justify-between gap-3 rounded-[2rem] border px-4 py-4 shadow-[0_18px_50px_rgba(118,146,178,0.16)]">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.32em] text-sky-500">Traveloop</p>
              <h1 className="truncate text-lg font-semibold text-slate-900">
                {currentNav.label === "Home" ? "Plan your dream trip" : currentNav.label}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block">
                <HeaderBadge>{user?.email || "Traveler"}</HeaderBadge>
              </div>
              <button
                onClick={logout}
                className="rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_16px_32px_rgba(14,165,233,0.25)] transition hover:-translate-y-0.5 hover:brightness-105"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="mt-3 hidden items-center gap-2 overflow-x-auto pb-1 md:flex">
            {navigation.map((item) => {
              const isActive = item.href === "/" ? location.pathname === "/" : location.pathname.startsWith(item.href);

              return (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-white text-sky-700 shadow-[0_12px_24px_rgba(118,146,178,0.16)]"
                      : "bg-white/70 text-slate-500 hover:bg-white hover:text-slate-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 pb-32">
          <PageTransition pageKey={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>

      {!location.pathname.includes('/new') && !location.pathname.includes('/edit') && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.08, duration: 0.35 }}
          className="fixed bottom-28 right-6 z-30 md:bottom-10 md:right-10 pointer-events-none"
        >
          <Link
            to="/trips/new"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 shadow-[0_22px_45px_rgba(20,184,166,0.35)] transition hover:-translate-y-1 hover:brightness-105 pointer-events-auto"
            aria-label="Create trip"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5.25v13.5M5.25 12h13.5" />
            </svg>
          </Link>
        </motion.div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-3xl px-3 pb-3">
        <div className="mx-auto flex items-center justify-between rounded-t-[2rem] rounded-b-[1.8rem] border border-white/70 bg-white/88 px-3 py-3 shadow-[0_-10px_40px_rgba(118,146,178,0.18)] backdrop-blur-xl">
          {navigation.map((item) => {
            const isActive = item.href === "/" ? location.pathname === "/" : location.pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                to={item.href}
                className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-center transition"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl transition ${
                    isActive ? "bg-sky-50 text-sky-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]" : "text-slate-400"
                  }`}
                >
                  <NavIcon path={item.icon} active={isActive} />
                </div>
                <span className={`text-[11px] font-medium ${isActive ? "text-sky-700" : "text-slate-400"}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
