import { expect } from 'chai';
import sinon from 'sinon';
import { NoteController } from '../../controllers/note.controller';
import { NoteService } from '../../services/note.service';
import { Request, Response } from 'express';
import mongoose from 'mongoose';

describe('NoteController', () => {
  let noteController: NoteController;
  let noteServiceStub: sinon.SinonStubbedInstance<NoteService>;
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusStub: sinon.SinonStub;
  let jsonStub: sinon.SinonStub;

  beforeEach(() => {
    noteController = new NoteController();
    noteServiceStub = sinon.createStubInstance(NoteService);
    (noteController as any).noteService = noteServiceStub;

    jsonStub = sinon.stub();
    statusStub = sinon.stub().returns({ json: jsonStub });
    
    req = { 
      body: {},
      params: {},
      query: {}
    };
    res = {
      status: statusStub,
      json: jsonStub
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('create', () => {
    it('should create a note successfully', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.body = {
        title: 'Test Note',
        content: 'Test content'
      };

      const mockNote = {
        _id: 'note123',
        title: 'Test Note',
        content: 'Test content',
        author: 'user123'
      };

      noteServiceStub.createNote.resolves(mockNote as any);

      await noteController.create(req as Request, res as Response);

      expect(statusStub.calledWith(201)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
      expect(response.message).to.include('created');
    });

    it('should return 401 when user is not authenticated', async () => {
      delete (req as any).user;
      req.body = {
        title: 'Test Note',
        content: 'Test content'
      };

      await noteController.create(req as Request, res as Response);

      expect(statusStub.calledWith(401)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 400 for missing title or content', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.body = { title: 'Test Note' }; // missing content

      await noteController.create(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 400 for title exceeding 200 characters', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.body = {
        title: 'a'.repeat(201),
        content: 'Test content'
      };

      await noteController.create(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
      expect(response.message).to.include('200 characters');
    });

    it('should return 400 for content exceeding 10000 characters', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.body = {
        title: 'Test Note',
        content: 'a'.repeat(10001)
      };

      await noteController.create(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
      expect(response.message).to.include('10000 characters');
    });
  });

  describe('list', () => {
    it('should list all notes for authenticated user', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };

      const mockNotes = [
        { _id: 'note1', title: 'Note 1', content: 'Content 1', author: 'user123' },
        { _id: 'note2', title: 'Note 2', content: 'Content 2', author: 'user123' }
      ];

      noteServiceStub.listNotes.resolves(mockNotes as any);

      await noteController.list(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
      expect(response.data).to.be.an('array');
    });

    it('should return 401 when user is not authenticated', async () => {
      delete (req as any).user;

      await noteController.list(req as Request, res as Response);

      expect(statusStub.calledWith(401)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should apply filters from query parameters', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.query = {
        isPinned: 'true',
        tags: 'javascript,node'
      };

      noteServiceStub.listNotes.resolves([]);

      await noteController.list(req as Request, res as Response);

      expect(noteServiceStub.listNotes.calledOnce).to.be.true;
      expect(statusStub.calledWith(200)).to.be.true;
    });
  });

  describe('getById', () => {
    it('should get note by id successfully', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: new mongoose.Types.ObjectId().toString() };

      const mockNote = {
        _id: req.params.id,
        title: 'Test Note',
        content: 'Test content',
        author: 'user123'
      };

      noteServiceStub.getNoteById.resolves(mockNote as any);

      await noteController.getById(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
    });

    it('should return 400 for invalid note id', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: 'invalid-id' };

      await noteController.getById(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
      expect(response.message).to.include('Invalid');
    });

    it('should return 404 for note not found', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: new mongoose.Types.ObjectId().toString() };

      noteServiceStub.getNoteById.resolves(null);

      await noteController.getById(req as Request, res as Response);

      expect(statusStub.calledWith(404)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
      expect(response.message).to.include('not found');
    });
  });

  describe('update', () => {
    it('should update note successfully', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: new mongoose.Types.ObjectId().toString() };
      req.body = {
        title: 'Updated Title'
      };

      const mockUpdatedNote = {
        _id: req.params.id,
        title: 'Updated Title',
        content: 'Test content',
        author: 'user123'
      };

      noteServiceStub.updateNote.resolves(mockUpdatedNote as any);

      await noteController.update(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
      expect(response.message).to.include('updated');
    });

    it('should return 400 for invalid note id', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: 'invalid-id' };
      req.body = { title: 'Updated Title' };

      await noteController.update(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 404 for note not found', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: new mongoose.Types.ObjectId().toString() };
      req.body = { title: 'Updated Title' };

      noteServiceStub.updateNote.resolves(null);

      await noteController.update(req as Request, res as Response);

      expect(statusStub.calledWith(404)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });

  describe('remove', () => {
    it('should delete note successfully', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: new mongoose.Types.ObjectId().toString() };

      noteServiceStub.deleteNote.resolves(true);

      await noteController.remove(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
      expect(response.message).to.include('deleted');
    });

    it('should return 400 for invalid note id', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: 'invalid-id' };

      await noteController.remove(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 404 for note not found', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };
      req.params = { id: new mongoose.Types.ObjectId().toString() };

      noteServiceStub.deleteNote.resolves(false);

      await noteController.remove(req as Request, res as Response);

      expect(statusStub.calledWith(404)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });
});

