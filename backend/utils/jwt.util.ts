import jwt, { SignOptions } from 'jsonwebtoken';

interface TokenPayload {
  userId: string;
  email: string;
  username: string;
}

interface DecodedToken extends TokenPayload {
  iat: number;
  exp: number;
}

export class JWTUtil {
  private static readonly ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET || 'your-access-token-secret-key';
  private static readonly ACCESS_TOKEN_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '7d';

  
  static generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, this.ACCESS_TOKEN_SECRET, {
      expiresIn: this.ACCESS_TOKEN_EXPIRY
    } as SignOptions);
  }


  static verifyAccessToken(token: string): DecodedToken {
    try {
      return jwt.verify(token, this.ACCESS_TOKEN_SECRET) as DecodedToken;
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }
  
  static decodeToken(token: string): DecodedToken | null {
    try {
      return jwt.decode(token) as DecodedToken;
    } catch (error) {
      return null;
    }
  }
}
