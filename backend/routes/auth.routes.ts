import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { authorizeUser } from '../middleware/authorization.middleware';

const authRouter = Router();
const authController = new AuthController();

// Using bind() - as controller functions use "this" and it points to the controller's instance.
authRouter.post('/register', authController.register.bind(authController));
authRouter.post('/login', authController.login.bind(authController));
authRouter.post('/forgot-password', authController.forgotPassword.bind(authController));
authRouter.post('/reset-password', authController.resetPassword.bind(authController));
authRouter.get('/profile/:userId', authenticateToken, authorizeUser, authController.getUserProfile.bind(authController));
authRouter.put('/profile', authenticateToken, authController.updateProfile.bind(authController));
authRouter.post('/change-password', authenticateToken, authController.changePassword.bind(authController));

export default authRouter;
