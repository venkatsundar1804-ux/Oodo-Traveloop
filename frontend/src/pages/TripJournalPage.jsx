import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatePanel from "../components/StatePanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { noteApi } from "../services/notes.js";
import { tripApi } from "../services/trips.js";
import { formatTimestamp } from "../utils/formatters.js";

function NoteCard({ note, isEditing, editValue, onEditChange, onStartEdit, onSave, onCancel, onDelete, isDeleting }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      className="rounded-[1.7rem] border border-white/10 bg-white/[0.05] p-5 text-white"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-mint/70">Journal note</p>
          <p className="mt-2 text-xs text-white/45">Updated {formatTimestamp(note.updatedAt)}</p>
        </div>
        <div className="flex gap-2">
          {isEditing ? null : (
            <button
              type="button"
              onClick={() => onStartEdit(note)}
              className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-white/75 transition hover:bg-white/[0.08] hover:text-white"
            >
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(note.id)}
            disabled={isDeleting}
            className="rounded-full border border-coral/20 bg-coral/10 px-3 py-2 text-xs font-medium text-coral transition hover:bg-coral/20 disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="mt-4">
          <textarea
            value={editValue}
            onChange={(event) => onEditChange(event.target.value)}
            className="min-h-36 w-full rounded-[1.2rem] border border-white/10 bg-slate-950/65 px-4 py-3 text-white outline-none transition focus:border-mint/50"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onSave(note.id)}
              className="rounded-full bg-gradient-to-r from-ocean to-mint px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110"
            >
              Save note
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full border border-white/12 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white/75 transition hover:bg-white/[0.08] hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-white/78">{note.content}</p>
      )}
    </motion.article>
  );
}

export default function TripJournalPage() {
  const { tripId } = useParams();
  const { token } = useAuth();
  const [trip, setTrip] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const [deletingNoteId, setDeletingNoteId] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadJournal = async () => {
      try {
        setError("");
        const [tripData, notesData] = await Promise.all([
          tripApi.getById(token, tripId),
          noteApi.list(token, tripId)
        ]);
        setTrip(tripData);
        setNotes(notesData);
      } catch (requestError) {
        const message = requestError.response?.data?.message || "Unable to load travel journal.";
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadJournal();
  }, [token, tripId]);

  const createNote = async (event) => {
    event.preventDefault();

    if (!newNote.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const created = await noteApi.create(token, tripId, { content: newNote });
      setNotes((current) => [created, ...current]);
      setNewNote("");
      toast.success("Journal note added.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to save note.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (note) => {
    setEditingNoteId(note.id);
    setEditingContent(note.content);
  };

  const saveEdit = async (noteId) => {
    if (!editingContent.trim()) {
      return;
    }

    try {
      const updated = await noteApi.update(token, tripId, noteId, { content: editingContent });
      setNotes((current) => current.map((note) => (note.id === noteId ? updated : note)));
      setEditingNoteId("");
      setEditingContent("");
      toast.success("Journal note updated.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to update note.";
      setError(message);
      toast.error(message);
    }
  };

  const deleteNote = async (noteId) => {
    setDeletingNoteId(noteId);

    try {
      await noteApi.remove(token, tripId, noteId);
      setNotes((current) => current.filter((note) => note.id !== noteId));
      toast.success("Journal note deleted.");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to delete note.";
      setError(message);
      toast.error(message);
    } finally {
      setDeletingNoteId("");
    }
  };

  if (isLoading) {
    return <LoadingScreen title="Loading travel journal" subtitle="Opening reflections, plans, and saved trip notes." />;
  }

  if (error && !trip) {
    return <StatePanel tone="error" eyebrow="Travel journal" title="Journal unavailable" description={error} />;
  }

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
            <Link to={`/trips/${tripId}`} className="text-sm text-mint">
              Back to trip
            </Link>
            <p className="mt-5 text-xs uppercase tracking-[0.32em] text-mint/70">Notes and Travel Journal</p>
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl">{trip?.title}</h1>
            <p className="mt-4 text-sm leading-7 text-white/62 md:text-base">
              Capture memories, logistics, ideas, and reflections for this specific trip in one clean journal stream.
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] px-5 py-4 text-white">
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">Saved notes</p>
            <p className="mt-2 text-3xl font-semibold">{notes.length}</p>
          </div>
        </div>
      </motion.section>

      {error ? <StatePanel tone="error" eyebrow="Journal issue" title="A note action failed" description={error} /> : null}

      <section className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="glass-panel rounded-[2rem] border border-white/10 p-6 text-white"
        >
          <p className="text-xs uppercase tracking-[0.24em] text-white/45">Add note</p>
          <h2 className="mt-2 text-2xl font-semibold">Write into the journey</h2>

          <form onSubmit={createNote} className="mt-6 space-y-4">
            <textarea
              value={newNote}
              onChange={(event) => setNewNote(event.target.value)}
              placeholder="Capture a plan, a memory, a booking reminder, or a place you do not want to miss."
              className="min-h-48 w-full rounded-[1.2rem] border border-white/10 bg-slate-950/65 px-4 py-3 text-white outline-none transition focus:border-mint/50"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-gradient-to-r from-ocean to-mint px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
            >
              {isSubmitting ? "Saving note..." : "Add note"}
            </button>
          </form>
        </motion.aside>

        <div className="space-y-4">
          <AnimatePresence>
            {notes.length ? (
              notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  isEditing={editingNoteId === note.id}
                  editValue={editingNoteId === note.id ? editingContent : note.content}
                  onEditChange={setEditingContent}
                  onStartEdit={startEdit}
                  onSave={saveEdit}
                  onCancel={() => {
                    setEditingNoteId("");
                    setEditingContent("");
                  }}
                  onDelete={deleteNote}
                  isDeleting={deletingNoteId === note.id}
                />
              ))
            ) : (
              <StatePanel
                eyebrow="No notes yet"
                title="This journal is ready for the first entry"
                description="Add your first note to start documenting plans, stories, ideas, and must-remember details for this trip."
              />
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
