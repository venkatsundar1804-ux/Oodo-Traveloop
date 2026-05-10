import { Router } from "express";
import { createNote, deleteNote, listNotes, updateNote } from "../controllers/note.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router({ mergeParams: true });

router.get("/", asyncHandler(listNotes));
router.post("/", asyncHandler(createNote));
router.put("/:noteId", asyncHandler(updateNote));
router.delete("/:noteId", asyncHandler(deleteNote));

export default router;
