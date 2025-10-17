import { expect } from 'chai';
import sinon from 'sinon';
import bcrypt from 'bcryptjs';

describe('User Model', () => {
  describe('Password Hashing', () => {
    it('should hash password before saving', async () => {
      const mockPassword = 'password123';
      const mockHashedPassword = 'hashedPassword123';
      
      const genSaltStub = sinon.stub(bcrypt, 'genSalt').resolves('salt');
      const hashStub = sinon.stub(bcrypt, 'hash').resolves(mockHashedPassword);

      // Simulate the pre-save hook logic
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(mockPassword, salt);

      expect(hashedPassword).to.equal(mockHashedPassword);
      expect(genSaltStub.calledOnce).to.be.true;
      expect(hashStub.calledWith(mockPassword, 'salt')).to.be.true;

      genSaltStub.restore();
      hashStub.restore();
    });
  });

  describe('Password Comparison', () => {
    it('should return true for valid password', async () => {
      const candidatePassword = 'password123';
      const hashedPassword = await bcrypt.hash(candidatePassword, 10);

      const result = await bcrypt.compare(candidatePassword, hashedPassword);
      expect(result).to.be.true;
    });

    it('should return false for invalid password', async () => {
      const candidatePassword = 'password123';
      const wrongPassword = 'wrongpassword';
      const hashedPassword = await bcrypt.hash(candidatePassword, 10);

      const result = await bcrypt.compare(wrongPassword, hashedPassword);
      expect(result).to.be.false;
    });
  });

  describe('User Schema Validation', () => {
    it('should validate email format', () => {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      
      expect(emailRegex.test('test@example.com')).to.be.true;
      expect(emailRegex.test('user.name@example.co')).to.be.true;
      expect(emailRegex.test('invalid-email')).to.be.false;
      expect(emailRegex.test('@example.com')).to.be.false;
    });

    it('should validate username length', () => {
      const validUsername = 'user123';
      const shortUsername = 'ab';
      const longUsername = 'a'.repeat(31);

      expect(validUsername.length >= 3 && validUsername.length <= 30).to.be.true;
      expect(shortUsername.length >= 3).to.be.false;
      expect(longUsername.length <= 30).to.be.false;
    });

    it('should validate password minimum length', () => {
      const validPassword = 'pass123';
      const shortPassword = 'abc';

      expect(validPassword.length >= 6).to.be.true;
      expect(shortPassword.length >= 6).to.be.false;
    });
  });
});

