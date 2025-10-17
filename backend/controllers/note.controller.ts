/// <reference path="../types/custom.d.ts" />
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { NoteService } from '../services/note.service';
import { CreateNoteDTO, UpdateNoteDTO } from '../DTOs/note.dtos';

export class NoteController {
  private noteService: NoteService;

  constructor() {
    this.noteService = new NoteService();
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const authorId = req.user?.userId;
      if (!authorId) {
        res.status(401).json({ success: false, message: 'Unauthorized', data: null });
        return;
      }

      const body: CreateNoteDTO = req.body;
      if (!body.title || !body.content) {
        res.status(400).json({ success: false, message: 'Title and content are required', data: null });
        return;
      }

      if (body.title.length > 200) {
        res.status(400).json({ success: false, message: 'Title cannot exceed 200 characters', data: null });
        return;
      }
      if (body.content.length > 10000) {
        res.status(400).json({ success: false, message: 'Content cannot exceed 10000 characters', data: null });
        return;
      }

      const note = await this.noteService.createNote(authorId, body);
      res.status(201).json({ success: true, message: 'Note created', data: note });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : 'Failed to create note', data: null });
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const authorId = req.user?.userId;
      if (!authorId) {
        res.status(401).json({ success: false, message: 'Unauthorized', data: null });
        return;
      }

      const { isPinned, isArchived, color } = req.query;
      const tagsRaw = req.query.tags as string | undefined; // comma-separated
      const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : undefined;

      const filters = {
        isPinned: typeof isPinned === 'string' ? isPinned === 'true' : undefined,
        isArchived: typeof isArchived === 'string' ? isArchived === 'true' : undefined,
        color: typeof color === 'string' ? color : undefined,
        tags,
      } as any;

      const notes = await this.noteService.listNotes(authorId, filters);
      res.status(200).json({ success: true, message: 'Notes fetched', data: notes });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : 'Failed to fetch notes', data: null });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const authorId = req.user?.userId;
      if (!authorId) {
        res.status(401).json({ success: false, message: 'Unauthorized', data: null });
        return;
      }
      const { id } = req.params as { id?: string };
      if (!id || !mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: 'Invalid note id', data: null });
        return;
      }
      const note = await this.noteService.getNoteById(authorId, id);
      if (!note) {
        res.status(404).json({ success: false, message: 'Note not found', data: null });
        return;
      }
      res.status(200).json({ success: true, message: 'Note fetched', data: note });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : 'Failed to fetch note', data: null });
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const authorId = req.user?.userId;
      if (!authorId) {
        res.status(401).json({ success: false, message: 'Unauthorized', data: null });
        return;
      }
      const { id } = req.params as { id?: string };
      if (!id || !mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: 'Invalid note id', data: null });
        return;
      }
      const body: UpdateNoteDTO = req.body;

      if (body.title && body.title.length > 200) {
        res.status(400).json({ success: false, message: 'Title cannot exceed 200 characters', data: null });
        return;
      }
      if (body.content && body.content.length > 10000) {
        res.status(400).json({ success: false, message: 'Content cannot exceed 10000 characters', data: null });
        return;
      }

      const updated = await this.noteService.updateNote(authorId, id, body);
      if (!updated) {
        res.status(404).json({ success: false, message: 'Note not found', data: null });
        return;
      }
      res.status(200).json({ success: true, message: 'Note updated', data: updated });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : 'Failed to update note', data: null });
    }
  }

  async remove(req: Request, res: Response): Promise<void> {
    try {
      const authorId = req.user?.userId;
      if (!authorId) {
        res.status(401).json({ success: false, message: 'Unauthorized', data: null });
        return;
      }
      const { id } = req.params as { id?: string };
      if (!id || !mongoose.isValidObjectId(id)) {
        res.status(400).json({ success: false, message: 'Invalid note id', data: null });
        return;
      }
      const deleted = await this.noteService.deleteNote(authorId, id);
      if (!deleted) {
        res.status(404).json({ success: false, message: 'Note not found', data: null });
        return;
      }
      res.status(200).json({ success: true, message: 'Note deleted', data: null });
    } catch (error) {
      res.status(500).json({ success: false, message: error instanceof Error ? error.message : 'Failed to delete note', data: null });
    }
  }
}


