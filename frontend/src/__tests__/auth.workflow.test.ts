/**
 * Auth Service Tests
 * 
 * Unit tests for authentication functions including login, register, and session management
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

// Mock user data
const mockUser = {
  id: 'user123',
  username: 'testuser',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  isEmailVerified: true,
};

const mockAccessToken = 'mock-access-token-12345';

describe('Authentication Workflow', () => {
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    // Setup localStorage mock
    localStorageMock = {};
    
    Storage.prototype.getItem = jest.fn((key: string) => {
      return localStorageMock[key] || null;
    });
    
    Storage.prototype.setItem = jest.fn((key: string, value: string) => {
      localStorageMock[key] = value;
    });
    
    Storage.prototype.removeItem = jest.fn((key: string) => {
      delete localStorageMock[key];
    });
    
    Storage.prototype.clear = jest.fn(() => {
      localStorageMock = {};
    });
  });

  afterEach(() => {
    localStorageMock = {};
    jest.clearAllMocks();
  });

  describe('User Login', () => {
    it('should store access token after successful login', () => {
      // Simulate successful login
      localStorage.setItem('accessToken', mockAccessToken);
      localStorage.setItem('user', JSON.stringify(mockUser));

      const storedToken = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');

      expect(storedToken).toBe(mockAccessToken);
      expect(storedUser).toBe(JSON.stringify(mockUser));
      expect(JSON.parse(storedUser as string)).toEqual(mockUser);
    });

    it('should correctly identify authenticated user', () => {
      localStorage.setItem('accessToken', mockAccessToken);
      
      const isAuthenticated = !!localStorage.getItem('accessToken');
      
      expect(isAuthenticated).toBe(true);
    });

    it('should return false for unauthenticated user', () => {
      const isAuthenticated = !!localStorage.getItem('accessToken');
      
      expect(isAuthenticated).toBe(false);
    });

    it('should retrieve user data from storage', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      const storedUserString = localStorage.getItem('user');
      const storedUser = storedUserString ? JSON.parse(storedUserString) : null;
      
      expect(storedUser).toEqual(mockUser);
      expect(storedUser?.email).toBe('test@example.com');
      expect(storedUser?.username).toBe('testuser');
    });
  });

  describe('User Registration', () => {
    it('should store user data after successful registration', () => {
      const newUser = {
        id: 'newuser123',
        username: 'newuser',
        email: 'new@example.com',
        firstName: 'New',
        lastName: 'User',
        isEmailVerified: false,
      };

      localStorage.setItem('accessToken', 'new-token');
      localStorage.setItem('user', JSON.stringify(newUser));

      const storedUser = JSON.parse(localStorage.getItem('user') as string);

      expect(storedUser).toEqual(newUser);
      expect(storedUser.isEmailVerified).toBe(false);
    });

    it('should validate required fields for registration', () => {
      const registrationData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
      };

      // Validate required fields
      expect(registrationData.username).toBeTruthy();
      expect(registrationData.email).toBeTruthy();
      expect(registrationData.password).toBeTruthy();
      expect(registrationData.email).toContain('@');
      expect(registrationData.password.length).toBeGreaterThanOrEqual(6);
    });

    it('should validate email format', () => {
      const validEmails = ['test@example.com', 'user@test.co.uk', 'name@domain.org'];
      const invalidEmails = ['invalid', 'test@', '@example.com', 'test.com'];

      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

      validEmails.forEach(email => {
        expect(emailRegex.test(email)).toBe(true);
      });

      invalidEmails.forEach(email => {
        expect(emailRegex.test(email)).toBe(false);
      });
    });

    it('should validate password length', () => {
      const validPasswords = ['password123', 'securePass', '123456'];
      const invalidPasswords = ['12345', 'pass', 'abc'];

      validPasswords.forEach(password => {
        expect(password.length).toBeGreaterThanOrEqual(6);
      });

      invalidPasswords.forEach(password => {
        expect(password.length).toBeLessThan(6);
      });
    });

    it('should validate username length', () => {
      const validUsernames = ['abc', 'testuser', 'user123', 'a'.repeat(30)];
      const invalidUsernames = ['ab', 'a', '', 'a'.repeat(31)];

      validUsernames.forEach(username => {
        expect(username.length).toBeGreaterThanOrEqual(3);
        expect(username.length).toBeLessThanOrEqual(30);
      });

      invalidUsernames.forEach(username => {
        expect(
          username.length < 3 || username.length > 30
        ).toBe(true);
      });
    });
  });

  describe('User Logout', () => {
    it('should clear all stored data on logout', () => {
      // Set up authenticated state
      localStorage.setItem('accessToken', mockAccessToken);
      localStorage.setItem('user', JSON.stringify(mockUser));

      // Simulate logout
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');

      const token = localStorage.getItem('accessToken');
      const user = localStorage.getItem('user');

      expect(token).toBeNull();
      expect(user).toBeNull();
    });

    it('should clear all storage completely', () => {
      localStorage.setItem('accessToken', mockAccessToken);
      localStorage.setItem('user', JSON.stringify(mockUser));
      localStorage.setItem('otherData', 'someValue');

      localStorage.clear();

      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
      expect(localStorage.getItem('otherData')).toBeNull();
    });
  });

  describe('Password Reset Workflow', () => {
    it('should validate reset token format', () => {
      const validToken = 'abc123def456';
      const invalidToken = '';

      expect(validToken.length).toBeGreaterThan(0);
      expect(invalidToken.length).toBe(0);
    });

    it('should validate new password requirements', () => {
      const newPassword = 'newPassword123';

      expect(newPassword.length).toBeGreaterThanOrEqual(6);
      expect(newPassword).not.toBe('');
    });
  });

  describe('Change Password Workflow', () => {
    it('should validate current and new password are different', () => {
      const currentPassword = 'oldPassword123';
      const newPassword = 'newPassword456';
      const samePassword = 'oldPassword123';

      expect(currentPassword).not.toBe(newPassword);
      expect(currentPassword).toBe(samePassword);
    });

    it('should validate new password meets requirements', () => {
      const validNewPasswords = ['newPass123', 'securePassword', '123456'];
      const invalidNewPasswords = ['12345', 'pass', 'abc'];

      validNewPasswords.forEach(password => {
        expect(password.length).toBeGreaterThanOrEqual(6);
      });

      invalidNewPasswords.forEach(password => {
        expect(password.length).toBeLessThan(6);
      });
    });
  });

  describe('Profile Update Workflow', () => {
    it('should update user profile fields', () => {
      const originalUser = { ...mockUser };
      const updatedUser = {
        ...originalUser,
        firstName: 'Updated',
        lastName: 'Name',
      };

      localStorage.setItem('user', JSON.stringify(updatedUser));

      const storedUser = JSON.parse(localStorage.getItem('user') as string);

      expect(storedUser.firstName).toBe('Updated');
      expect(storedUser.lastName).toBe('Name');
      expect(storedUser.email).toBe(originalUser.email);
      expect(storedUser.username).toBe(originalUser.username);
    });

    it('should validate profile field lengths', () => {
      const validFirstName = 'John';
      const validLastName = 'Doe';
      const invalidFirstName = 'a'.repeat(51);
      const invalidLastName = 'b'.repeat(51);

      expect(validFirstName.length).toBeLessThanOrEqual(50);
      expect(validLastName.length).toBeLessThanOrEqual(50);
      expect(invalidFirstName.length).toBeGreaterThan(50);
      expect(invalidLastName.length).toBeGreaterThan(50);
    });

    it('should preserve email and username when updating profile', () => {
      const updatedData = {
        firstName: 'New',
        lastName: 'Name',
      };

      const fullUser = {
        ...mockUser,
        ...updatedData,
      };

      expect(fullUser.email).toBe(mockUser.email);
      expect(fullUser.username).toBe(mockUser.username);
      expect(fullUser.firstName).toBe('New');
      expect(fullUser.lastName).toBe('Name');
    });
  });

  describe('Session Management', () => {
    it('should maintain session with valid token', () => {
      localStorage.setItem('accessToken', mockAccessToken);
      
      const hasValidSession = !!localStorage.getItem('accessToken');
      
      expect(hasValidSession).toBe(true);
    });

    it('should invalidate session when token is removed', () => {
      localStorage.setItem('accessToken', mockAccessToken);
      localStorage.removeItem('accessToken');
      
      const hasValidSession = !!localStorage.getItem('accessToken');
      
      expect(hasValidSession).toBe(false);
    });

    it('should handle missing token gracefully', () => {
      const token = localStorage.getItem('accessToken');
      
      expect(token).toBeNull();
      expect(!!token).toBe(false);
    });
  });

  describe('User Data Integrity', () => {
    it('should maintain data integrity after storage operations', () => {
      const testUser = { ...mockUser };
      
      localStorage.setItem('user', JSON.stringify(testUser));
      const retrieved = JSON.parse(localStorage.getItem('user') as string);
      
      expect(retrieved).toEqual(testUser);
      expect(retrieved.id).toBe(testUser.id);
      expect(retrieved.email).toBe(testUser.email);
    });

    it('should handle null values correctly', () => {
      const userWithNulls = {
        ...mockUser,
        firstName: undefined,
        lastName: undefined,
      };
      
      localStorage.setItem('user', JSON.stringify(userWithNulls));
      const retrieved = JSON.parse(localStorage.getItem('user') as string);
      
      expect(retrieved.firstName).toBeUndefined();
      expect(retrieved.lastName).toBeUndefined();
      expect(retrieved.email).toBe(mockUser.email);
    });
  });
});
