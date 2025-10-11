/// <reference path="../types/custom.d.ts" />
import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { LoginDTO, RegisterDto, ForgotPasswordDTO, ResetPasswordDTO } from '../DTOs/auth.dtos';

export class AuthController {
    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    
    async register(req: Request, res: Response): Promise<void> {
        try {
            const userData: RegisterDto = req.body;

            // Basic validation
            if (!userData.email || !userData.password || !userData.username) {
                res.status(400).json({
                    success: false,
                    message: 'Email, password, and username are required',
                    data: null
                });
                return;
            }

            // Email format validation
            const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
            if (!emailRegex.test(userData.email)) {
                res.status(400).json({
                    success: false,
                    message: 'Please provide a valid email address',
                    data: null
                });
                return;
            }

            // Password length validation
            if (userData.password.length < 6) {
                res.status(400).json({
                    success: false,
                    message: 'Password must be at least 6 characters long',
                    data: null
                });
                return;
            }

            // Username length validation
            if (userData.username.length < 3 || userData.username.length > 30) {
                res.status(400).json({
                    success: false,
                    message: 'Username must be between 3 and 30 characters',
                    data: null
                });
                return;
            }

            const result = await this.authService.register(userData);

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: result
            });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Registration failed',
                data: null
            });
        }
    }

    
    async login(req: Request, res: Response): Promise<void> {
        try {
            const userData: LoginDTO = req.body;

            // Basic validation
            if (!userData.email || !userData.password) {
                res.status(400).json({
                    success: false,
                    message: 'Email and password are required',
                    data: null
                });
                return;
            }

            // Email format validation
            const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
            if (!emailRegex.test(userData.email)) {
                res.status(400).json({
                    success: false,
                    message: 'Please provide a valid email address',
                    data: null
                });
                return;
            }

            const result = await this.authService.login(userData);

            res.status(200).json({
                success: true,
                message: 'Login successful',
                data: result
            });
        } catch (error) {
            console.error('Login error:', error);
            
            // Handle specific authentication errors
            if (error instanceof Error && error.message.includes('Invalid email or password')) {
                res.status(401).json({
                    success: false,
                    message: 'Invalid email or password',
                    data: null
                });
                return;
            }

            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Login failed',
                data: null
            });
        }
    }

   
    async getUserProfile(req: Request, res: Response): Promise<void> {
        try {
            
            const userId = req.user?.userId;

            if (!userId) {
                res.status(400).json({
                    success: false,
                    message: 'User ID is required',
                    data: null
                });
                return;
            }

            const result = await this.authService.getUserProfile(userId);

            res.status(200).json({
                success: true,
                message: 'User profile retrieved successfully',
                data: result
            });
        } catch (error) {
            console.error('Get profile error:', error);
            
            // Handle user not found error
            if (error instanceof Error && error.message.includes('User not found')) {
                res.status(404).json({
                    success: false,
                    message: 'User not found',
                    data: null
                });
                return;
            }

            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Failed to get user profile',
                data: null
            });
        }
    }

    async forgotPassword(req: Request, res: Response): Promise<void> {
        try {
            const userData: ForgotPasswordDTO = req.body;

            // Basic validation
            if (!userData.email) {
                res.status(400).json({
                    success: false,
                    message: 'Email is required',
                    data: null
                });
                return;
            }

            // Email format validation
            const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
            if (!emailRegex.test(userData.email)) {
                res.status(400).json({
                    success: false,
                    message: 'Please provide a valid email address',
                    data: null
                });
                return;
            }

            const result = await this.authService.forgotPassword(userData);

            res.status(200).json({
                success: true,
                message: result.message,
                data: null
            });
        } catch (error) {
            console.error('Forgot password error:', error);
            
            // Handle email not found error
            if (error instanceof Error && error.message.includes('Email not found')) {
                res.status(404).json({
                    success: false,
                    message: 'Email not found',
                    data: null
                });
                return;
            }

            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Failed to process forgot password request',
                data: null
            });
        }
    }

    async resetPassword(req: Request, res: Response): Promise<void> {
        try {
            const userData: ResetPasswordDTO = req.body;

            // Basic validation
            if (!userData.token || !userData.newPassword) {
                res.status(400).json({
                    success: false,
                    message: 'Reset token and new password are required',
                    data: null
                });
                return;
            }

            // Password length validation
            if (userData.newPassword.length < 6) {
                res.status(400).json({
                    success: false,
                    message: 'Password must be at least 6 characters long',
                    data: null
                });
                return;
            }

            const result = await this.authService.resetPassword(userData);

            res.status(200).json({
                success: true,
                message: result.message,
                data: null
            });
        } catch (error) {
            console.error('Reset password error:', error);
            
            // Handle invalid or expired token error
            if (error instanceof Error && error.message.includes('Invalid or expired reset token')) {
                res.status(400).json({
                    success: false,
                    message: 'Invalid or expired reset token',
                    data: null
                });
                return;
            }

            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : 'Failed to reset password',
                data: null
            });
        }
    }


}
