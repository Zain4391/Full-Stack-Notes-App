import { expect } from 'chai';
import sinon from 'sinon';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models';
import { JWTUtil } from '../../utils/jwt.util';
import crypto from 'crypto';

describe('AuthService', () => {
  let authService: AuthService;
  let userFindOneStub: sinon.SinonStub;
  let userSaveStub: sinon.SinonStub;
  let jwtGenerateStub: sinon.SinonStub;

  beforeEach(() => {
    authService = new AuthService();
    userFindOneStub = sinon.stub(User, 'findOne');
    jwtGenerateStub = sinon.stub(JWTUtil, 'generateAccessToken');
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User'
      };

      userFindOneStub.resolves(null);
      jwtGenerateStub.returns('mock-token');

      const mockUser = {
        _id: 'user123',
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        isEmailVerified: false,
        save: sinon.stub().resolves()
      };

      sinon.stub(User.prototype, 'save').resolves(mockUser);

      const result = await authService.register(userData);

      expect(result).to.have.property('user');
      expect(result).to.have.property('accessToken');
      expect(result.accessToken).to.equal('mock-token');
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      userFindOneStub.resolves({ email: userData.email });

      try {
        await authService.register(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('email already exists');
      }
    });

    it('should throw error if username already exists', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      userFindOneStub.resolves({ username: userData.username });

      try {
        await authService.register(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('Username is already taken');
      }
    });
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const mockUser = {
        _id: 'user123',
        username: 'testuser',
        email: userData.email,
        isEmailVerified: false,
        comparePassword: sinon.stub().resolves(true),
        save: sinon.stub().resolves()
      };

      userFindOneStub.returns({ select: sinon.stub().resolves(mockUser) });
      jwtGenerateStub.returns('mock-token');

      const result = await authService.login(userData);

      expect(result).to.have.property('user');
      expect(result).to.have.property('accessToken');
      expect(result.accessToken).to.equal('mock-token');
    });

    it('should throw error for invalid email', async () => {
      const userData = {
        email: 'invalid@example.com',
        password: 'password123'
      };

      userFindOneStub.returns({ select: sinon.stub().resolves(null) });

      try {
        await authService.login(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('Invalid email or password');
      }
    });

    it('should throw error for invalid password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const mockUser = {
        _id: 'user123',
        email: userData.email,
        comparePassword: sinon.stub().resolves(false)
      };

      userFindOneStub.returns({ select: sinon.stub().resolves(mockUser) });

      try {
        await authService.login(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('Invalid email or password');
      }
    });
  });

  describe('getUserProfile', () => {
    it('should return user profile for valid userId', async () => {
      const userId = 'user123';
      const mockUser = {
        _id: userId,
        username: 'testuser',
        email: 'test@example.com',
        isEmailVerified: false
      };

      sinon.stub(User, 'findById').resolves(mockUser);
      jwtGenerateStub.returns('mock-token');

      const result = await authService.getUserProfile(userId);

      expect(result).to.have.property('user');
      expect(result).to.have.property('accessToken');
      expect(result.user.id).to.equal(userId);
    });

    it('should throw error for invalid userId', async () => {
      const userId = 'invalid-user-id';

      sinon.stub(User, 'findById').resolves(null);

      try {
        await authService.getUserProfile(userId);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('User not found');
      }
    });
  });

  describe('forgotPassword', () => {
    it('should generate reset token for valid email', async () => {
      const userData = { email: 'test@example.com' };
      const mockUser = {
        _id: 'user123',
        email: userData.email,
        save: sinon.stub().resolves()
      };

      userFindOneStub.resolves(mockUser);

      const result = await authService.forgotPassword(userData);

      expect(result).to.have.property('message');
      expect(result.message).to.include('reset token generated');
    });

    it('should throw error for invalid email', async () => {
      const userData = { email: 'invalid@example.com' };

      userFindOneStub.resolves(null);

      try {
        await authService.forgotPassword(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('Email not found');
      }
    });
  });

  describe('resetPassword', () => {
    it('should reset password with valid token', async () => {
      const userData = {
        token: 'valid-token',
        newPassword: 'newpassword123'
      };

      const mockUser = {
        _id: 'user123',
        resetToken: userData.token,
        resetTokenExpiry: new Date(Date.now() + 10000),
        save: sinon.stub().resolves()
      };

      userFindOneStub.resolves(mockUser);

      const result = await authService.resetPassword(userData);

      expect(result).to.have.property('message');
      expect(result.message).to.include('Password reset successfully');
    });

    it('should throw error for invalid or expired token', async () => {
      const userData = {
        token: 'invalid-token',
        newPassword: 'newpassword123'
      };

      userFindOneStub.resolves(null);

      try {
        await authService.resetPassword(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('Invalid or expired reset token');
      }
    });

    it('should throw error for short password', async () => {
      const userData = {
        token: 'valid-token',
        newPassword: 'short'
      };

      const mockUser = {
        _id: 'user123',
        resetToken: userData.token,
        resetTokenExpiry: new Date(Date.now() + 10000)
      };

      userFindOneStub.resolves(mockUser);

      try {
        await authService.resetPassword(userData);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).to.be.instanceOf(Error);
        expect((error as Error).message).to.include('at least 6 characters');
      }
    });
  });
});

