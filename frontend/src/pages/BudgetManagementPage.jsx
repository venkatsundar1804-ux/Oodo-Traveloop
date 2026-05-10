import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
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
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";

const categoryOptions = [
  { key: "lodgingBudget", label: "Lodging", color: "#38bdf8" },
  { key: "transportBudget", label: "Transport", color: "#34d399" },
  { key: "foodBudget", label: "Food", color: "#f59e0b" },
  { key: "activityBudget", label: "Activities", color: "#fb7185" },
  { key: "miscellaneous", label: "Misc", color: "#c084fc" }
];

const emptyBudget = {
  totalBudget: 0,
  estimatedSpent: 0,
  actualSpent: 0,
  lodgingBudget: 0,
  transportBudget: 0,
  foodBudget: 0,
  activityBudget: 0,
  miscellaneous: 0,
  currency: "USD",
  remainingBudget: 0,
  expenseEntries: []
};

function normalizeBudgetPayload(result) {
  const candidate = result?.budget ?? result;

  if (!candidate || typeof candidate !== "object") {
    return emptyBudget;
  }

  return {
    ...emptyBudget,
    ...candidate,
    expenseEntries: Array.isArray(candidate.expenseEntries) ? candidate.expenseEntries : []
  };
}

function formatCurrency(value, currencyCode = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode
  }).format(Number(value || 0));
}

function SummaryCard({ label, value, helper, tone }) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      className="glass-panel rounded-[1.8rem] border border-slate-200 p-5 text-slate-900 shadow-glow"
    >
      <div className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${tone}`}>{label}</div>
      <p className="mt-4 text-3xl font-semibold">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </motion.div>
  );
}

function InputField({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

export default function BudgetManagementPage() {
  const { token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [budgetData, setBudgetData] = useState(emptyBudget);
  const [budgetForm, setBudgetForm] = useState({
    totalBudget: "",
    currency: "USD",
    lodgingBudget: "",
    transportBudget: "",
    foodBudget: "",
    activityBudget: "",
    miscellaneous: ""
  });
  const [addFundsAmount, setAddFundsAmount] = useState("");
  const [expenseForm, setExpenseForm] = useState({
    amount: "",
    category: "miscellaneous",
    note: ""
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isBudgetLoading, setIsBudgetLoading] = useState(false);
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [isAddingFunds, setIsAddingFunds] = useState(false);
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [error, setError] = useState("");

  const syncBudgetForm = (budget) => {
    setBudgetForm({
      totalBudget: budget.totalBudget ? String(budget.totalBudget) : "",
      currency: budget.currency || "USD",
      lodgingBudget: budget.lodgingBudget ? String(budget.lodgingBudget) : "",
      transportBudget: budget.transportBudget ? String(budget.transportBudget) : "",
      foodBudget: budget.foodBudget ? String(budget.foodBudget) : "",
      activityBudget: budget.activityBudget ? String(budget.activityBudget) : "",
      miscellaneous: budget.miscellaneous ? String(budget.miscellaneous) : ""
    });
  };

  const loadTrips = async (preferredTripId = "") => {
    const data = await tripApi.list(token);
    setTrips(data);
    const nextTripId = preferredTripId || selectedTripId || data[0]?.id || "";
    setSelectedTripId(nextTripId);
    return { data, nextTripId };
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        setError("");
        const { nextTripId } = await loadTrips();

        if (nextTripId) {
          setIsBudgetLoading(true);
          const result = await tripApi.getBudget(token, nextTripId);
          const nextBudget = normalizeBudgetPayload(result);
          setBudgetData(nextBudget);
          syncBudgetForm(nextBudget);
        }
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load budget workspace.";
        setError(message);
        toast.error(message);
      } finally {
        setIsBudgetLoading(false);
        setIsLoading(false);
      }
    };

    bootstrap();
  }, [token]);

  useEffect(() => {
    if (!selectedTripId || isLoading) {
      return;
    }

    const loadBudget = async () => {
      try {
        setIsBudgetLoading(true);
        setError("");
        const result = await tripApi.getBudget(token, selectedTripId);
        const nextBudget = normalizeBudgetPayload(result);
        setBudgetData(nextBudget);
        syncBudgetForm(nextBudget);
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load the selected trip budget.";
        setError(message);
        toast.error(message);
      } finally {
        setIsBudgetLoading(false);
      }
    };

    loadBudget();
  }, [selectedTripId, token, isLoading]);

  const selectedTrip = useMemo(
    () => trips.find((trip) => trip.id === selectedTripId) || null,
    [trips, selectedTripId]
  );

  const overallSummary = useMemo(
    () =>
      trips.reduce(
        (acc, trip) => {
          const tripBudget = trip.budget || emptyBudget;
          acc.totalBudget += Number(tripBudget.totalBudget || 0);
          acc.actualSpent += Number(tripBudget.actualSpent || 0);
          return acc;
        },
        { totalBudget: 0, actualSpent: 0 }
      ),
    [trips]
  );

  const expenseBreakdown = useMemo(() => {
    const fromEntries = categoryOptions.map((category) => ({
      name: category.label,
      color: category.color,
      amount: (budgetData.expenseEntries || [])
        .filter((entry) => entry.category === category.key)
        .reduce((sum, entry) => sum + Number(entry.amount || 0), 0)
    }));

    const totalFromEntries = fromEntries.reduce((sum, item) => sum + item.amount, 0);
    if (totalFromEntries > 0) {
      return fromEntries;
    }

    return categoryOptions.map((category) => ({
      name: category.label,
      color: category.color,
      amount: Number(budgetData[category.key] || 0)
    }));
  }, [budgetData]);

  const dailySpending = useMemo(() => {
    if (budgetData.expenseEntries?.length) {
      const grouped = budgetData.expenseEntries.reduce((acc, entry) => {
        const day = new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        acc[day] = (acc[day] || 0) + Number(entry.amount || 0);
        return acc;
      }, {});

      return Object.entries(grouped).map(([day, amount]) => ({ day, amount }));
    }

    return [
      { day: "Day 1", amount: Number(budgetData.actualSpent || 0) },
      { day: "Day 2", amount: 0 },
      { day: "Day 3", amount: 0 }
    ];
  }, [budgetData]);

  const handleBudgetChange = (field, value) => {
    setBudgetForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleSaveBudget = async (event) => {
    event.preventDefault();
    if (!selectedTripId) {
      return;
    }

    setIsSavingBudget(true);
    try {
      const result = await tripApi.updateBudget(token, selectedTripId, {
        totalBudget: Number(budgetForm.totalBudget || 0),
        currency: budgetForm.currency || "USD",
        lodgingBudget: Number(budgetForm.lodgingBudget || 0),
        transportBudget: Number(budgetForm.transportBudget || 0),
        foodBudget: Number(budgetForm.foodBudget || 0),
        activityBudget: Number(budgetForm.activityBudget || 0),
        miscellaneous: Number(budgetForm.miscellaneous || 0),
        actualSpent: Number(budgetData.actualSpent || 0)
      });

      const nextBudget = normalizeBudgetPayload(result);
      setBudgetData(nextBudget);
      syncBudgetForm(nextBudget);
      await loadTrips(selectedTripId);
      toast.success("Trip budget saved.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to save the trip budget.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSavingBudget(false);
    }
  };

  const handleAddFunds = async (event) => {
    event.preventDefault();
    if (!selectedTripId || !addFundsAmount) {
      return;
    }

    setIsAddingFunds(true);
    try {
      const result = await tripApi.updateBudget(token, selectedTripId, {
        ...budgetData,
        totalBudget: Number(budgetData.totalBudget || 0) + Number(addFundsAmount || 0)
      });

      const nextBudget = normalizeBudgetPayload(result);
      setBudgetData(nextBudget);
      syncBudgetForm(nextBudget);
      setAddFundsAmount("");
      await loadTrips(selectedTripId);
      toast.success("More budget added to the trip.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to add more budget right now.";
      setError(message);
      toast.error(message);
    } finally {
      setIsAddingFunds(false);
    }
  };

  const handleExpenseChange = (field, value) => {
    setExpenseForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleAddExpense = async (event) => {
    event.preventDefault();
    if (!selectedTripId || !expenseForm.amount) {
      return;
    }

    setIsAddingExpense(true);
    try {
      const result = await tripApi.addExpense(token, selectedTripId, {
        amount: Number(expenseForm.amount || 0),
        category: expenseForm.category,
        note: expenseForm.note
      });

      const nextBudget = normalizeBudgetPayload(result);
      setBudgetData(nextBudget);
      syncBudgetForm(nextBudget);
      setExpenseForm({
        amount: "",
        category: "miscellaneous",
        note: ""
      });
      await loadTrips(selectedTripId);
      toast.success("Expense added to the trip.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to add the expense.";
      setError(message);
      toast.error(message);
    } finally {
      setIsAddingExpense(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen title="Loading budgets" subtitle="Connecting your trips, spending, and budget controls." />;
  }

  if (!trips.length) {
    return (
      <StatePanel
        eyebrow="No trips yet"
        title="Create a trip to start budgeting"
        description="Once you create a trip, you can set a total budget, add more funds later, and track spending as you go."
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-8"
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.32em] text-sky-500">Budget Management</p>
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl">Run each trip like a real travel wallet.</h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
              Set a total budget, top it up later, and log real spending against a selected trip with live remaining balance.
            </p>
          </div>

          <div className="w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 sm:w-80">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Active trip</p>
            <select
              value={selectedTripId}
              onChange={(event) => setSelectedTripId(event.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
            >
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.title}
                </option>
              ))}
            </select>
            {selectedTrip ? <p className="mt-3 text-sm text-slate-500">{selectedTrip.destination}</p> : null}
          </div>
        </div>
      </motion.section>

      {error ? <StatePanel tone="error" eyebrow="Budget" title="Budget workspace issue" description={error} /> : null}

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Trip budget"
          value={formatCurrency(budgetData.totalBudget, budgetData.currency)}
          helper="Total budget currently assigned to this trip."
          tone="bg-white text-slate-900"
        />
        <SummaryCard
          label="Spent so far"
          value={formatCurrency(budgetData.actualSpent, budgetData.currency)}
          helper="Real spending recorded so far."
          tone="bg-rose-100 text-rose-600"
        />
        <SummaryCard
          label="Remaining"
          value={formatCurrency(budgetData.remainingBudget, budgetData.currency)}
          helper="How much room is still left in the trip."
          tone="bg-emerald-100 text-emerald-600"
        />
        <SummaryCard
          label="All trips"
          value={formatCurrency(overallSummary.totalBudget, budgetData.currency)}
          helper={`Spent ${formatCurrency(overallSummary.actualSpent, budgetData.currency)} across your whole account.`}
          tone="bg-sky-100 text-sky-600"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <motion.form
          onSubmit={handleSaveBudget}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-7"
        >
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Trip budget</p>
          <h2 className="mt-2 text-2xl font-semibold">Set your planned budget</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <InputField label="Total budget">
              <input
                type="number"
                min="0"
                value={budgetForm.totalBudget}
                onChange={(event) => handleBudgetChange("totalBudget", event.target.value)}
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>

            <InputField label="Currency">
              <input
                type="text"
                value={budgetForm.currency}
                onChange={(event) => handleBudgetChange("currency", event.target.value.toUpperCase())}
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>

            <InputField label="Lodging allocation">
              <input
                type="number"
                min="0"
                value={budgetForm.lodgingBudget}
                onChange={(event) => handleBudgetChange("lodgingBudget", event.target.value)}
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>

            <InputField label="Transport allocation">
              <input
                type="number"
                min="0"
                value={budgetForm.transportBudget}
                onChange={(event) => handleBudgetChange("transportBudget", event.target.value)}
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>

            <InputField label="Food allocation">
              <input
                type="number"
                min="0"
                value={budgetForm.foodBudget}
                onChange={(event) => handleBudgetChange("foodBudget", event.target.value)}
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>

            <InputField label="Activities allocation">
              <input
                type="number"
                min="0"
                value={budgetForm.activityBudget}
                onChange={(event) => handleBudgetChange("activityBudget", event.target.value)}
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>
          </div>

          <InputField label="Miscellaneous allocation">
            <input
              type="number"
              min="0"
              value={budgetForm.miscellaneous}
              onChange={(event) => handleBudgetChange("miscellaneous", event.target.value)}
              className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
            />
          </InputField>

          <button
            type="submit"
            disabled={isSavingBudget || isBudgetLoading}
            className="mt-5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105 disabled:opacity-60"
          >
            {isSavingBudget ? "Saving..." : "Save budget"}
          </button>
        </motion.form>

        <div className="space-y-5">
          <motion.form
            onSubmit={handleAddFunds}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-7"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Top up budget</p>
            <h2 className="mt-2 text-2xl font-semibold">Add more amount</h2>
            <p className="mt-3 text-sm text-slate-500">Increase the budget when the trip grows or you want more buffer.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="number"
                min="0"
                value={addFundsAmount}
                onChange={(event) => setAddFundsAmount(event.target.value)}
                placeholder="Amount to add"
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
              <button
                type="submit"
                disabled={isAddingFunds}
                className="rounded-full bg-gradient-to-r from-amber-400 to-rose-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105 disabled:opacity-60"
              >
                {isAddingFunds ? "Adding..." : "Add funds"}
              </button>
            </div>
          </motion.form>

          <motion.form
            onSubmit={handleAddExpense}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-7"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Spending log</p>
            <h2 className="mt-2 text-2xl font-semibold">Track spending</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <InputField label="Amount">
                <input
                  type="number"
                  min="0"
                  value={expenseForm.amount}
                  onChange={(event) => handleExpenseChange("amount", event.target.value)}
                  placeholder="125"
                  className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
                />
              </InputField>

              <InputField label="Category">
                <select
                  value={expenseForm.category}
                  onChange={(event) => handleExpenseChange("category", event.target.value)}
                  className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
                >
                  {categoryOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </InputField>
            </div>

            <InputField label="Note">
              <input
                type="text"
                value={expenseForm.note}
                onChange={(event) => handleExpenseChange("note", event.target.value)}
                placeholder="Dinner in Shibuya"
                className="w-full rounded-[1.1rem] bg-slate-100 px-4 py-3 outline-none"
              />
            </InputField>

            <button
              type="submit"
              disabled={isAddingExpense}
              className="mt-5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105 disabled:opacity-60"
            >
              {isAddingExpense ? "Saving..." : "Add expense"}
            </button>
          </motion.form>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.92fr_1.08fr]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-7"
        >
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Category view</p>
          <h2 className="mt-2 text-2xl font-semibold">Budget and spend shape</h2>

          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseBreakdown} dataKey="amount" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={4}>
                  {expenseBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value), budgetData.currency)} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {expenseBreakdown.map((item) => (
              <div key={item.name} className="rounded-[1.2rem] border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <p className="text-sm font-medium text-slate-900">{item.name}</p>
                  </div>
                  <p className="text-sm text-slate-600">{formatCurrency(item.amount, budgetData.currency)}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-7"
        >
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Spend trend</p>
          <h2 className="mt-2 text-2xl font-semibold">Recent spending pattern</h2>

          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySpending} barCategoryGap={18}>
                <CartesianGrid stroke="rgba(148, 163, 184, 0.24)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => formatCurrency(Number(value), budgetData.currency)} />
                <Bar dataKey="amount" radius={[14, 14, 0, 0]} fill="url(#budgetBarGradient)" />
                <defs>
                  <linearGradient id="budgetBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#67e8f9" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 rounded-[1.4rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Budget status</p>
            <p className="mt-3 text-3xl font-semibold">
              {budgetData.totalBudget > 0
                ? `${Math.round((budgetData.actualSpent / budgetData.totalBudget) * 100 || 0)}% used`
                : "No budget set"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Remaining balance: {formatCurrency(budgetData.remainingBudget, budgetData.currency)}
            </p>
          </div>
        </motion.div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="glass-panel rounded-[2rem] border border-slate-200 p-6 text-slate-900 md:p-7"
      >
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Recent expenses</p>
        <h2 className="mt-2 text-2xl font-semibold">Trip spending history</h2>

        <div className="mt-6 space-y-3">
          {budgetData.expenseEntries?.length ? (
            budgetData.expenseEntries
              .slice()
              .reverse()
              .map((entry) => (
                <div key={entry.id} className="flex flex-col gap-3 rounded-[1.4rem] border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{entry.note || "Trip expense"}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">
                      {entry.category} • {new Date(entry.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-slate-900">{formatCurrency(entry.amount, budgetData.currency)}</p>
                </div>
              ))
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
              No expenses logged yet. Add your first hotel, food, or activity spend above.
            </div>
          )}
        </div>
      </motion.section>
    </div>
  );
}
