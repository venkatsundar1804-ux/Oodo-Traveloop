import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";
import StatePanel from "../components/StatePanel.jsx";

const categories = ["clothing", "electronics", "documents"];

const initialItems = [
  { id: "pack-1", label: "Travel jackets", category: "clothing", packed: true },
  { id: "pack-2", label: "Universal adapter", category: "electronics", packed: false },
  { id: "pack-3", label: "Passport", category: "documents", packed: true },
  { id: "pack-4", label: "Phone charger", category: "electronics", packed: false },
  { id: "pack-5", label: "Walking shoes", category: "clothing", packed: false }
];

const createId = () => `pack-${Math.random().toString(36).slice(2, 10)}`;

function SummaryCard({ label, value, helper }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4 text-white">
      <p className="text-xs uppercase tracking-[0.22em] text-white/45">{label}</p>
      <p className="mt-3 text-2xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-white/55">{helper}</p>
    </div>
  );
}

function PackingItem({ item, onToggle, onRemove }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      className={`flex items-center gap-4 rounded-[1.35rem] border px-4 py-4 transition ${
        item.packed
          ? "border-mint/20 bg-mint/[0.08]"
          : "border-white/10 bg-white/[0.04]"
      }`}
    >
      <motion.button
        type="button"
        onClick={() => onToggle(item.id)}
        whileTap={{ scale: 0.92 }}
        className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
          item.packed
            ? "border-mint/40 bg-mint text-slate-950"
            : "border-white/15 bg-slate-950/55 text-white/45"
        }`}
        aria-label={item.packed ? "Mark unpacked" : "Mark packed"}
      >
        <AnimatePresence mode="wait" initial={false}>
          {item.packed ? (
            <motion.svg
              key="checked"
              initial={{ scale: 0.45, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.45, opacity: 0 }}
              transition={{ duration: 0.18 }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              className="h-5 w-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.2 4.2L19 7.5" />
            </motion.svg>
          ) : (
            <motion.span
              key="unchecked"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              className="h-3 w-3 rounded-full bg-white/20"
            />
          )}
        </AnimatePresence>
      </motion.button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-medium transition ${
            item.packed ? "text-white/90 line-through decoration-mint/50" : "text-white/82"
          }`}
        >
          {item.label}
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/40">{item.category}</p>
      </div>

      <button
        type="button"
        onClick={() => onRemove(item.id)}
        className="rounded-full border border-coral/20 bg-coral/10 px-3 py-2 text-xs font-medium text-coral transition hover:bg-coral/20"
      >
        Remove
      </button>
    </motion.div>
  );
}

export default function PackingChecklistPage() {
  const { token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState({ label: "", category: "clothing" });

  useEffect(() => {
    tripApi.list(token).then(data => {
      setTrips(data);
      if (data.length > 0 && !selectedTripId) {
        setSelectedTripId(data[0].id);
      }
    }).catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!selectedTripId) return;
    try {
      const saved = localStorage.getItem(`traveloop_packing_items_${selectedTripId}`);
      if (saved) setItems(JSON.parse(saved));
      else setItems(initialItems);
    } catch {
      setItems(initialItems);
    }
  }, [selectedTripId]);

  useEffect(() => {
    if (!selectedTripId) return;
    localStorage.setItem(`traveloop_packing_items_${selectedTripId}`, JSON.stringify(items));
  }, [items, selectedTripId]);

  const groupedItems = useMemo(
    () =>
      categories.map((category) => ({
        category,
        items: items.filter((item) => item.category === category)
      })),
    [items]
  );

  const packedCount = items.filter((item) => item.packed).length;
  const completion = items.length ? Math.round((packedCount / items.length) * 100) : 0;

  const addItem = (event) => {
    event.preventDefault();

    if (!form.label.trim()) {
      toast.error("Add an item name before saving it to the checklist.");
      return;
    }

    setItems((current) => [
      ...current,
      {
        id: createId(),
        label: form.label.trim(),
        category: form.category,
        packed: false
      }
    ]);
    setForm((current) => ({
      ...current,
      label: ""
    }));
    toast.success("Checklist item added.");
  };

  const togglePacked = (itemId) => {
    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? {
              ...item,
              packed: !item.packed
            }
          : item
      )
    );
  };

  const removeItem = (itemId) => {
    setItems((current) => current.filter((item) => item.id !== itemId));
    toast.success("Checklist item removed.");
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white md:p-8"
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.32em] text-mint/70">Packing Checklist</p>
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl">Pack lighter, forget less, move faster.</h1>
            <p className="mt-4 text-sm leading-7 text-white/62 md:text-base">
              Build a simple trip checklist, group essentials by category, and track what is packed
              with a minimal checklist that feels calm on mobile and desktop.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-[1.6rem] border border-white/10 bg-white/[0.04] p-5">
            <div className="mb-4">
              <p className="text-xs uppercase tracking-[0.22em] text-white/60 mb-2">Selected Trip</p>
              <select 
                value={selectedTripId} 
                onChange={(e) => setSelectedTripId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/65 px-3 py-2 text-sm text-white outline-none"
              >
                {trips.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                {trips.length === 0 && <option value="">No trips found</option>}
              </select>
            </div>
            <div className="flex items-center justify-between text-sm text-white/60">
              <span>Packing progress</span>
              <span>{completion}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completion}%` }}
                transition={{ duration: 0.45 }}
                className="h-full rounded-full bg-gradient-to-r from-ocean to-mint"
              />
            </div>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-5 md:grid-cols-3">
        <SummaryCard label="Checklist items" value={items.length} helper="Everything currently on your packing list." />
        <SummaryCard label="Packed" value={packedCount} helper="Items already checked off and ready to go." />
        <SummaryCard label="Unpacked" value={items.length - packedCount} helper="Things still waiting to be added to the bag." />
      </section>

      <section className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white"
        >
          <p className="text-xs uppercase tracking-[0.24em] text-white/45">Add item</p>
          <h2 className="mt-2 text-2xl font-semibold">Quick packing entry</h2>

          <form onSubmit={addItem} className="mt-6 space-y-4">
            <div>
              <label htmlFor="packing-item" className="text-sm text-white/75">
                Item name
              </label>
              <input
                id="packing-item"
                type="text"
                value={form.label}
                onChange={(event) => setForm((current) => ({ ...current, label: event.target.value }))}
                placeholder="Noise-canceling headphones"
                className="mt-2 w-full rounded-[1.15rem] border border-white/10 bg-slate-950/65 px-4 py-3 text-white outline-none transition focus:border-mint/50"
              />
            </div>

            <div>
              <label htmlFor="packing-category" className="text-sm text-white/75">
                Category
              </label>
              <select
                id="packing-category"
                value={form.category}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                className="mt-2 w-full rounded-[1.15rem] border border-white/10 bg-slate-950/65 px-4 py-3 text-white outline-none transition focus:border-mint/50"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-ocean to-mint px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110"
            >
              Add checklist item
            </button>
          </form>
        </motion.aside>

        <div className="grid gap-5 lg:grid-cols-3">
          {groupedItems.map((group, index) => (
            <motion.section
              key={group.category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="glass-panel rounded-[2rem] border border-white/10 p-5 text-white"
            >
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-white/45">Category</p>
                  <h2 className="mt-2 text-2xl font-semibold capitalize">{group.category}</h2>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/60">
                  {group.items.length} items
                </span>
              </div>

              <div className="mt-5 space-y-3">
                <AnimatePresence>
                  {group.items.length ? (
                    group.items.map((item) => (
                      <PackingItem
                        key={item.id}
                        item={item}
                        onToggle={togglePacked}
                        onRemove={removeItem}
                      />
                    ))
                  ) : (
                    <StatePanel
                      eyebrow="Empty category"
                      title={`No ${group.category} items yet`}
                      description="Add a few essentials on the left to start organizing this section."
                    />
                  )}
                </AnimatePresence>
              </div>
            </motion.section>
          ))}
        </div>
      </section>
    </div>
  );
}
