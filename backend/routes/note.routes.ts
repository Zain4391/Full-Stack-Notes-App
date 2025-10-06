import { Router } from 'express';
import { NoteController } from '../controllers/note.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const noteRouter = Router();
const controller = new NoteController();

// Authenticated routes
noteRouter.post('/', authenticateToken, controller.create.bind(controller));
noteRouter.get('/', authenticateToken, controller.list.bind(controller));
noteRouter.get('/:id', authenticateToken, controller.getById.bind(controller));
noteRouter.patch('/:id', authenticateToken, controller.update.bind(controller));
noteRouter.delete('/:id', authenticateToken, controller.remove.bind(controller));

export default noteRouter;


