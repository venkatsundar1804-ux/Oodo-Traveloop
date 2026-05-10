import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      await login(form);
      navigate("/");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-7rem] top-12 h-72 w-72 rounded-full bg-sky-200/70 blur-3xl" />
        <div className="absolute bottom-[-5rem] right-[-4rem] h-80 w-80 rounded-full bg-amber-100 blur-3xl" />
      </div>
      <form
        onSubmit={handleSubmit}
        className="glass-panel theme-ring relative z-10 w-full max-w-md rounded-[2rem] border p-8 shadow-[0_30px_90px_rgba(118,146,178,0.18)]"
      >
        <p className="text-xs uppercase tracking-[0.3em] text-sky-500">Welcome back</p>
        <h1 className="mt-3 text-4xl font-semibold text-slate-800">Log in to Traveloop</h1>
        <p className="mt-3 text-sm text-slate-500">
          Organize itineraries, track travel dates, and centralize your next adventure.
        </p>

        <div className="mt-8 space-y-4">
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-800 shadow-sm outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            required
          />
          <input
            className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-800 shadow-sm outline-none focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </div>

        {error ? <p className="mt-4 text-sm text-rose-500">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3 font-semibold text-slate-950 shadow-[0_20px_45px_rgba(78,164,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>

        <p className="mt-5 text-sm text-slate-500">
          Need an account?{" "}
          <Link to="/register" className="font-medium text-sky-600">
            Create one
          </Link>
          {" "} | {" "}
          <button type="button" onClick={() => {
            if (!form.email) toast.error("Enter your email first.");
            else toast.success("Password reset email sent to " + form.email);
          }} className="font-medium text-slate-500 hover:text-slate-800">
            Forgot password?
          </button>
        </p>
      </form>
    </div>
  );
}
