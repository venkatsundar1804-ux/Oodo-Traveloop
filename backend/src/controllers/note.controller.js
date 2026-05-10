import { StatusCodes } from "http-status-codes";
import {
  createNoteForTrip,
  deleteNoteForTrip,
  listNotesByTripForUser,
  updateNoteForTrip
} from "../services/note.service.js";

export const listNotes = async (req, res) => {
  const notes = await listNotesByTripForUser(req.params.tripId, req.user.sub);
  res.status(StatusCodes.OK).json(notes);
};

export const createNote = async (req, res) => {
  const note = await createNoteForTrip(req.params.tripId, req.user.sub, req.body);
  res.status(StatusCodes.CREATED).json(note);
};

export const updateNote = async (req, res) => {
  const note = await updateNoteForTrip(req.params.tripId, req.params.noteId, req.user.sub, req.body);
  res.status(StatusCodes.OK).json(note);
};

export const deleteNote = async (req, res) => {
  await deleteNoteForTrip(req.params.tripId, req.params.noteId, req.user.sub);
  res.status(StatusCodes.OK).json({
    message: "Note deleted successfully."
  });
};
