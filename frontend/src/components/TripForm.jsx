import { useState } from "react";

const initialState = {
  title: "",
  destination: "",
  startDate: "",
  endDate: "",
  budget: "",
  description: ""
};

export default function TripForm({ onSubmit, isSubmitting }) {
  const [form, setForm] = useState(initialState);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit(form);
    setForm(initialState);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm text-white/70">
          Trip title
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none ring-0 placeholder:text-white/30"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Summer in Japan"
            required
          />
        </label>
        <label className="text-sm text-white/70">
          Destination
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none placeholder:text-white/30"
            name="destination"
            value={form.destination}
            onChange={handleChange}
            placeholder="Tokyo, Kyoto, Osaka"
            required
          />
        </label>
        <label className="text-sm text-white/70">
          Start date
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={handleChange}
            required
          />
        </label>
        <label className="text-sm text-white/70">
          End date
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white"
            name="endDate"
            type="date"
            value={form.endDate}
            onChange={handleChange}
            required
          />
        </label>
        <label className="text-sm text-white/70 md:col-span-2">
          Budget
          <input
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none placeholder:text-white/30"
            name="budget"
            type="number"
            min="0"
            step="0.01"
            value={form.budget}
            onChange={handleChange}
            placeholder="2500"
          />
        </label>
        <label className="text-sm text-white/70 md:col-span-2">
          Notes
          <textarea
            className="mt-2 min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-white outline-none placeholder:text-white/30"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Food spots, transport ideas, lodging preferences..."
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 rounded-full bg-ocean px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-mint disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : "Create trip"}
      </button>
    </form>
  );
}

