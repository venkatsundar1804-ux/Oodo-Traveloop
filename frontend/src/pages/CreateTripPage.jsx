import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { tripApi } from "../services/trips.js";
import { getAssetUrl } from "../utils/assets.js";

const initialForm = {
  title: "",
  destination: "",
  startDate: "",
  endDate: "",
  budget: "",
  description: "",
  coverImage: null
};

function FormField({ label, children, error }) {
  return (
    <div>
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <div className="mt-2">{children}</div>
      {error ? <p className="mt-2 text-sm text-rose-500">{error}</p> : null}
    </div>
  );
}

export default function CreateTripPage() {
  const navigate = useNavigate();
  const { tripId } = useParams();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();
  const isEditMode = Boolean(tripId);
  const [form, setForm] = useState(initialForm);
  const [previewUrl, setPreviewUrl] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingTrip, setIsLoadingTrip] = useState(isEditMode);
  const initialTitle = searchParams.get("title") || "";
  const initialDestination = searchParams.get("destination") || "";

  const validations = useMemo(
    () => ({
      title: !form.title.trim() ? "Trip name is required." : "",
      startDate: !form.startDate ? "Start date is required." : "",
      endDate: !form.endDate ? "End date is required." : "",
      dateRange:
        form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)
          ? "End date must be after the start date."
          : "",
      coverImage:
        form.coverImage && !form.coverImage.type.startsWith("image/")
          ? "Cover image must be an image file."
          : form.coverImage && form.coverImage.size > 5 * 1024 * 1024
            ? "Cover image must be 5MB or smaller."
            : ""
    }),
    [form]
  );

  useEffect(() => {
    if (!isEditMode) {
      return undefined;
    }

    const loadTrip = async () => {
      try {
        setApiError("");
        const trip = await tripApi.getById(token, tripId);
        setForm({
          title: trip.title || "",
          destination: trip.destination || "",
          startDate: trip.startDate ? trip.startDate.slice(0, 10) : "",
          endDate: trip.endDate ? trip.endDate.slice(0, 10) : "",
          budget: trip.budget?.totalBudget || trip.budget || "",
          description: trip.description || "",
          coverImage: null
        });
        setExistingImageUrl(trip.coverImageUrl || "");
        setPreviewUrl(trip.coverImageUrl ? getAssetUrl(trip.coverImageUrl) : "");
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load this trip.";
        setApiError(message);
        toast.error(message);
      } finally {
        setIsLoadingTrip(false);
      }
    };

    loadTrip();
    return undefined;
  }, [isEditMode, token, tripId]);

  useEffect(() => {
    if (isEditMode) {
      return;
    }

    setForm((current) => ({
      ...current,
      title: current.title || initialTitle,
      destination: current.destination || initialDestination
    }));
  }, [initialDestination, initialTitle, isEditMode]);

  useEffect(() => () => {
    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value
    }));
    setErrors((current) => ({
      ...current,
      [name]: "",
      dateRange: ""
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;

    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setForm((current) => ({
      ...current,
      coverImage: file
    }));
    setErrors((current) => ({
      ...current,
      coverImage: ""
    }));
    setPreviewUrl(file ? URL.createObjectURL(file) : existingImageUrl ? getAssetUrl(existingImageUrl) : "");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {
      title: validations.title,
      startDate: validations.startDate,
      endDate: validations.endDate,
      dateRange: validations.dateRange,
      coverImage: validations.coverImage
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }

    setIsSubmitting(true);
    setApiError("");

    try {
      const payload = new FormData();
      payload.append("title", form.title.trim());
      if (form.destination) payload.append("destination", form.destination.trim());
      payload.append("startDate", form.startDate);
      payload.append("endDate", form.endDate);
      if (form.budget) payload.append("budget", form.budget);
      payload.append("description", form.description.trim());

      if (form.coverImage) {
        payload.append("coverImage", form.coverImage);
      }

      const trip = isEditMode
        ? await tripApi.update(token, tripId, payload)
        : await tripApi.create(token, payload);
      toast.success(isEditMode ? "Trip updated successfully." : "Trip created successfully.");
      navigate(isEditMode ? `/trips/${trip.id}` : `/activities?tripId=${trip.id}`);
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to save trip right now.";
      setApiError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingTrip) {
    return <LoadingScreen title="Loading trip editor" subtitle="Preparing your destination details and visuals." />;
  }

  if (apiError && isEditMode && !form.title && !isLoadingTrip) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <StatePanel tone="error" eyebrow="Trip editor" title="This trip could not be opened" description={apiError} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-32">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-[2rem] border p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-sky-500">{isEditMode ? "Edit trip" : "Create trip"}</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">
              {isEditMode ? "Refresh this travel plan" : "Build a trip in minutes"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              Add a title, dates, and a strong cover image so your trip feels like a real product card from the start.
            </p>
          </div>
          <Link to="/trips" className="text-sm font-semibold text-sky-600">
            Back to trips
          </Link>
        </div>
      </motion.section>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]"
      >
        <div className="space-y-5">
          <div className="rounded-[2rem] bg-white p-5 shadow-[0_20px_48px_rgba(118,146,178,0.12)] sm:p-6">
            <div className="grid gap-5">
              <FormField label="Trip name" error={errors.title}>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Summer in Japan"
                  className="w-full rounded-3xl border-none bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                />
              </FormField>

              <FormField label="Destination" error={errors.destination}>
                <div className="space-y-3">
                  <input
                    name="destination"
                    value={form.destination}
                    onChange={handleChange}
                    placeholder="Tokyo, Japan"
                    className="w-full rounded-3xl border-none bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                  />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                      Want ideas first? Open Explore with this destination and pick places after saving the trip.
                    </p>
                    <Link
                      to={`/activities${form.destination.trim() ? `?query=${encodeURIComponent(form.destination.trim())}` : ""}`}
                      className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-rose-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_16px_32px_rgba(251,191,36,0.22)] transition hover:-translate-y-0.5 hover:brightness-105"
                    >
                      Browse in Explore
                    </Link>
                  </div>
                </div>
              </FormField>

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Start date" error={errors.startDate}>
                  <input
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                    className="w-full rounded-3xl border-none bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                  />
                </FormField>

                <FormField label="End date" error={errors.endDate}>
                  <input
                    name="endDate"
                    type="date"
                    value={form.endDate}
                    onChange={handleChange}
                    className="w-full rounded-3xl border-none bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                  />
                </FormField>
              </div>

              {errors.dateRange ? <p className="text-sm text-rose-500">{errors.dateRange}</p> : null}

              <FormField label="Budget">
                <input
                  name="budget"
                  type="number"
                  min="0"
                  value={form.budget}
                  onChange={handleChange}
                  placeholder="5000"
                  className="w-full rounded-3xl border-none bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                />
              </FormField>

              <FormField label="Trip story">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Food stops, places you want to see, where to stay, and the overall vibe."
                  className="min-h-36 w-full rounded-3xl border-none bg-slate-100 px-4 py-3 text-slate-900 outline-none ring-0 focus:ring-2 focus:ring-sky-200"
                />
              </FormField>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-5 shadow-[0_20px_48px_rgba(118,146,178,0.12)] sm:p-6">
            <FormField label="Cover image" error={errors.coverImage}>
              <label
                htmlFor="coverImage"
                className="flex cursor-pointer flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-sky-100 bg-sky-50/70 px-5 py-10 text-center transition hover:border-sky-200 hover:bg-sky-50"
              >
                <span className="text-base font-semibold text-slate-900">Upload destination cover</span>
                <span className="mt-2 text-sm text-slate-500">PNG, JPG, or WEBP up to 5MB</span>
              </label>
              <input
                id="coverImage"
                name="coverImage"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
            </FormField>

            {existingImageUrl && !form.coverImage ? (
              <p className="mt-3 text-sm text-slate-500">Using the current saved cover image.</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-5">
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_48px_rgba(118,146,178,0.12)]">
            {previewUrl ? (
              <img src={previewUrl} alt="Trip cover preview" className="h-72 w-full object-cover sm:h-[25rem]" />
            ) : (
              <div className="flex h-72 items-end bg-gradient-to-br from-cyan-100 via-sky-100 to-blue-200 p-6 text-slate-950 sm:h-[25rem]">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-600">Preview card</p>
                  <h3 className="mt-3 text-3xl font-semibold">{form.title || "Your next destination"}</h3>
                  <p className="mt-3 max-w-xs text-sm text-slate-700">
                    Large destination visuals make the trip board feel polished right away.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-[2rem] bg-white p-5 shadow-[0_20px_48px_rgba(118,146,178,0.12)]">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Save flow</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">Ready for your trip card</p>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Traveloop saves the basics first, then you can move into itinerary, budget, notes, and sharing.
            </p>

            {apiError ? <p className="mt-4 text-sm text-rose-500">{apiError}</p> : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_18px_36px_rgba(14,165,233,0.24)] transition hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-60"
            >
              {isSubmitting ? "Saving trip..." : isEditMode ? "Save changes" : "Create trip"}
            </button>
          </div>
        </div>
      </motion.form>
    </div>
  );
}
