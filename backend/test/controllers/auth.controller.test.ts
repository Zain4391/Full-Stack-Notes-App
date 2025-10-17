import { expect } from 'chai';
import sinon from 'sinon';
import { AuthController } from '../../controllers/auth.controller';
import { AuthService } from '../../services/auth.service';
import { Request, Response } from 'express';

describe('AuthController', () => {
  let authController: AuthController;
  let authServiceStub: sinon.SinonStubbedInstance<AuthService>;
  let req: Partial<Request>;
  let res: Partial<Response>;
  let statusStub: sinon.SinonStub;
  let jsonStub: sinon.SinonStub;

  beforeEach(() => {
    authController = new AuthController();
    authServiceStub = sinon.createStubInstance(AuthService);
    (authController as any).authService = authServiceStub;

    jsonStub = sinon.stub();
    statusStub = sinon.stub().returns({ json: jsonStub });
    
    req = { body: {} };
    res = {
      status: statusStub,
      json: jsonStub
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      req.body = userData;

      const mockResult = {
        user: { id: 'user123', username: 'testuser', email: 'test@example.com', isEmailVerified: false },
        accessToken: 'mock-token'
      };

      authServiceStub.register.resolves(mockResult);

      await authController.register(req as Request, res as Response);

      expect(statusStub.calledWith(201)).to.be.true;
      expect(jsonStub.calledOnce).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
      expect(response.message).to.include('registered successfully');
    });

    it('should return 400 for missing fields', async () => {
      req.body = { email: 'test@example.com' }; // missing username and password

      await authController.register(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      expect(jsonStub.calledOnce).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 400 for invalid email format', async () => {
      req.body = {
        username: 'testuser',
        email: 'invalid-email',
        password: 'password123'
      };

      await authController.register(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
      expect(response.message).to.include('valid email');
    });

    it('should return 400 for short password', async () => {
      req.body = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'short'
      };

      await authController.register(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
      expect(response.message).to.include('6 characters');
    });

    it('should return 400 for invalid username length', async () => {
      req.body = {
        username: 'ab',
        email: 'test@example.com',
        password: 'password123'
      };

      await authController.register(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      req.body = userData;

      const mockResult = {
        user: { id: 'user123', username: 'testuser', email: 'test@example.com', isEmailVerified: false },
        accessToken: 'mock-token'
      };

      authServiceStub.login.resolves(mockResult);

      await authController.login(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      expect(jsonStub.calledOnce).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
      expect(response.message).to.include('Login successful');
    });

    it('should return 400 for missing fields', async () => {
      req.body = { email: 'test@example.com' }; // missing password

      await authController.login(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 401 for invalid credentials', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      authServiceStub.login.rejects(new Error('Invalid email or password'));

      await authController.login(req as Request, res as Response);

      expect(statusStub.calledWith(401)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });

  describe('getUserProfile', () => {
    it('should get user profile successfully', async () => {
      (req as any).user = { userId: 'user123', email: 'test@example.com', username: 'testuser' };

      const mockResult = {
        user: { id: 'user123', username: 'testuser', email: 'test@example.com', isEmailVerified: false },
        accessToken: 'mock-token'
      };

      authServiceStub.getUserProfile.resolves(mockResult);

      await authController.getUserProfile(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
    });

    it('should return 400 for missing userId', async () => {
      delete (req as any).user;

      await authController.getUserProfile(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 404 for user not found', async () => {
      (req as any).user = { userId: 'invalid-user-id', email: 'test@example.com', username: 'testuser' };

      authServiceStub.getUserProfile.rejects(new Error('User not found'));

      await authController.getUserProfile(req as Request, res as Response);

      expect(statusStub.calledWith(404)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });

  describe('forgotPassword', () => {
    it('should process forgot password request successfully', async () => {
      req.body = { email: 'test@example.com' };

      authServiceStub.forgotPassword.resolves({ message: 'Reset token generated' });

      await authController.forgotPassword(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
    });

    it('should return 400 for missing email', async () => {
      req.body = {};

      await authController.forgotPassword(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 404 for email not found', async () => {
      req.body = { email: 'notfound@example.com' };

      authServiceStub.forgotPassword.rejects(new Error('Email not found'));

      await authController.forgotPassword(req as Request, res as Response);

      expect(statusStub.calledWith(404)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      req.body = {
        token: 'valid-token',
        newPassword: 'newpassword123'
      };

      authServiceStub.resetPassword.resolves({ message: 'Password reset successfully' });

      await authController.resetPassword(req as Request, res as Response);

      expect(statusStub.calledWith(200)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.true;
    });

    it('should return 400 for missing fields', async () => {
      req.body = { token: 'valid-token' }; // missing newPassword

      await authController.resetPassword(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });

    it('should return 400 for invalid token', async () => {
      req.body = {
        token: 'invalid-token',
        newPassword: 'newpassword123'
      };

      authServiceStub.resetPassword.rejects(new Error('Invalid or expired reset token'));

      await authController.resetPassword(req as Request, res as Response);

      expect(statusStub.calledWith(400)).to.be.true;
      const response = jsonStub.firstCall.args[0];
      expect(response.success).to.be.false;
    });
  });
});

