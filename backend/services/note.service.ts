import { CreateNoteDTO, UpdateNoteDTO } from "../DTOs/note.dtos";
import { Note, INote } from "../models";
import mongoose from "mongoose";

export class NoteService {
  async createNote(authorId: string, data: CreateNoteDTO): Promise<INote> {
    const note = new Note({
      ...data,
      author: new mongoose.Types.ObjectId(authorId),
    });
    await note.save();
    return note;
  }

  async listNotes(authorId: string, filters?: Partial<Pick<INote, "isPinned" | "isArchived" | "tags" | "color">>): Promise<INote[]> {
    const query: any = { author: authorId };
    if (typeof filters?.isPinned === "boolean") query.isPinned = filters.isPinned;
    if (typeof filters?.isArchived === "boolean") query.isArchived = filters.isArchived;
    if (filters?.color) query.color = filters.color;
    if (filters?.tags && Array.isArray(filters.tags) && filters.tags.length > 0) {
      query.tags = { $all: filters.tags.map((t: string) => t.toLowerCase().trim()) };
    }
    return await Note.find(query).sort({ updatedAt: -1 });
  }

  async getNoteById(authorId: string, noteId: string): Promise<INote | null> {
    return await Note.findOne({ _id: noteId, author: authorId });
  }

  async updateNote(authorId: string, noteId: string, data: UpdateNoteDTO): Promise<INote | null> {
    const update: any = { ...data };
    if (update.tags) {
      update.tags = update.tags.map((t: string) => t.toLowerCase().trim());
    }
    return await Note.findOneAndUpdate(
      { _id: noteId, author: authorId },
      update,
      { new: true }
    );
  }

  async deleteNote(authorId: string, noteId: string): Promise<boolean> {
    const res = await Note.deleteOne({ _id: noteId, author: authorId });
    return res.deletedCount === 1;
  }
}


