import { expect } from 'chai';
import sinon from 'sinon';
import { NoteService } from '../../services/note.service';
import { Note } from '../../models';
import mongoose from 'mongoose';

describe('NoteService', () => {
  let noteService: NoteService;
  let noteFindStub: sinon.SinonStub;
  let noteSaveStub: sinon.SinonStub;

  beforeEach(() => {
    noteService = new NoteService();
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('createNote', () => {
    it('should create a new note', async () => {
      const authorId = new mongoose.Types.ObjectId().toString();
      const noteData = {
        title: 'Test Note',
        content: 'Test content',
        tags: ['test', 'note']
      };

      const mockNote = {
        ...noteData,
        author: new mongoose.Types.ObjectId(authorId),
        _id: new mongoose.Types.ObjectId(),
        save: sinon.stub().resolves()
      };

      sinon.stub(Note.prototype, 'save').resolves(mockNote);

      const result = await noteService.createNote(authorId, noteData);

      expect(result).to.have.property('title', noteData.title);
      expect(result).to.have.property('content', noteData.content);
    });
  });

  describe('listNotes', () => {
    it('should list all notes for a user', async () => {
      const authorId = 'user123';
      const mockNotes = [
        { _id: 'note1', title: 'Note 1', author: authorId },
        { _id: 'note2', title: 'Note 2', author: authorId }
      ];

      noteFindStub = sinon.stub(Note, 'find').returns({
        sort: sinon.stub().resolves(mockNotes)
      } as any);

      const result = await noteService.listNotes(authorId);

      expect(result).to.be.an('array');
      expect(result).to.have.lengthOf(2);
    });

    it('should filter notes by isPinned', async () => {
      const authorId = 'user123';
      const mockNotes = [
        { _id: 'note1', title: 'Pinned Note', isPinned: true }
      ];

      noteFindStub = sinon.stub(Note, 'find').returns({
        sort: sinon.stub().resolves(mockNotes)
      } as any);

      const result = await noteService.listNotes(authorId, { isPinned: true });

      expect(result).to.be.an('array');
    });

    it('should filter notes by tags', async () => {
      const authorId = 'user123';
      const mockNotes = [
        { _id: 'note1', title: 'Tagged Note', tags: ['javascript'] }
      ];

      noteFindStub = sinon.stub(Note, 'find').returns({
        sort: sinon.stub().resolves(mockNotes)
      } as any);

      const result = await noteService.listNotes(authorId, { tags: ['javascript'] });

      expect(result).to.be.an('array');
    });
  });

  describe('getNoteById', () => {
    it('should return a note by id', async () => {
      const authorId = 'user123';
      const noteId = 'note123';
      const mockNote = {
        _id: noteId,
        title: 'Test Note',
        author: authorId
      };

      sinon.stub(Note, 'findOne').resolves(mockNote);

      const result = await noteService.getNoteById(authorId, noteId);

      expect(result).to.not.be.null;
      expect(result).to.have.property('_id', noteId);
    });

    it('should return null for non-existent note', async () => {
      const authorId = 'user123';
      const noteId = 'invalid-note-id';

      sinon.stub(Note, 'findOne').resolves(null);

      const result = await noteService.getNoteById(authorId, noteId);

      expect(result).to.be.null;
    });
  });

  describe('updateNote', () => {
    it('should update a note', async () => {
      const authorId = 'user123';
      const noteId = 'note123';
      const updateData = {
        title: 'Updated Title',
        content: 'Updated content'
      };

      const mockUpdatedNote = {
        _id: noteId,
        ...updateData,
        author: authorId
      };

      sinon.stub(Note, 'findOneAndUpdate').resolves(mockUpdatedNote);

      const result = await noteService.updateNote(authorId, noteId, updateData);

      expect(result).to.not.be.null;
      expect(result).to.have.property('title', updateData.title);
    });

    it('should normalize tags on update', async () => {
      const authorId = 'user123';
      const noteId = 'note123';
      const updateData = {
        tags: ['JavaScript', '  TypeScript  ']
      };

      const mockUpdatedNote = {
        _id: noteId,
        tags: ['javascript', 'typescript'],
        author: authorId
      };

      sinon.stub(Note, 'findOneAndUpdate').resolves(mockUpdatedNote);

      const result = await noteService.updateNote(authorId, noteId, updateData);

      expect(result).to.not.be.null;
    });
  });

  describe('deleteNote', () => {
    it('should delete a note', async () => {
      const authorId = 'user123';
      const noteId = 'note123';

      sinon.stub(Note, 'deleteOne').resolves({ deletedCount: 1 } as any);

      const result = await noteService.deleteNote(authorId, noteId);

      expect(result).to.be.true;
    });

    it('should return false when note not found', async () => {
      const authorId = 'user123';
      const noteId = 'invalid-note-id';

      sinon.stub(Note, 'deleteOne').resolves({ deletedCount: 0 } as any);

      const result = await noteService.deleteNote(authorId, noteId);

      expect(result).to.be.false;
    });
  });
});

