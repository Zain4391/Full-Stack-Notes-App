import { Router } from 'express';
import { AuthController } from '@/controllers/auth.controller';

const authRouter = Router();
const authController = new AuthController();

// Using bind() - as controller functions use "this" and it points to the controller's instance.
authRouter.post('/register', authController.register.bind(authController));
authRouter.post('/login', authController.login.bind(authController));
authRouter.get('/profile/:userId', authController.getUserProfile.bind(authController));

export default authRouter;
