import { Request, Response, NextFunction } from 'express';
import { JWTUtil } from '../utils/jwt.util';

// Extend Request interface to include user data
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: string;
                email: string;
                username: string;
            };
        }
    }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            res.status(401).json({
                success: false,
                message: 'Access token is required',
                data: null
            });
            return;
        }

        // Verify the token
        const decoded = JWTUtil.verifyAccessToken(token);
        
        // Add user info to request object
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            username: decoded.username
        };

        next();
    } catch (error) {
        console.error('Token verification error:', error);
        res.status(401).json({
            success: false,
            message: 'Invalid or expired access token',
            data: null
        });
    }
};
