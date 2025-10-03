import { Request, Response, NextFunction } from 'express';

export const authorizeUser = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const requestedUserId = req.params.userId;
        const authenticatedUserId = req.user?.userId;

        if (!authenticatedUserId) {
            res.status(401).json({
                success: false,
                message: 'User not authenticated',
                data: null
            });
            return;
        }

        if (requestedUserId !== authenticatedUserId) {
            res.status(403).json({
                success: false,
                message: 'Access denied. You can only access your own profile',
                data: null
            });
            return;
        }

        next();
    } catch (error) {
        console.error('Authorization error:', error);
        res.status(500).json({
            success: false,
            message: 'Authorization failed',
            data: null
        });
    }
};
