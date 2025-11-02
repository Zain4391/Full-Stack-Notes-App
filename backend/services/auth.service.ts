import { LoginDTO, RegisterDto, ForgotPasswordDTO, ResetPasswordDTO, UpdateProfileDTO, ChangePasswordDTO } from "../DTOs/auth.dtos";
import { User } from "../models";
import { AuthResponse } from "../Responses/auth.response";
import { JWTUtil } from "../utils/jwt.util";
import crypto from 'crypto';

export class AuthService {
    async register(userData: RegisterDto): Promise<AuthResponse> {
        try {
            const { username, email, password, firstName, lastName } = userData;
            
            // Check if user already exists
            const existingUser = await User.findOne({
                $or: [{ email }, { username }]
            });

            if (existingUser) {
                if (existingUser.email === email) {
                    throw new Error('User with this email already exists');
                }
                if (existingUser.username === username) {
                    throw new Error('Username is already taken');
                }
            }

            // Create new user
            const newUser = new User({
                username,
                email,
                password,
                firstName,
                lastName,
                isEmailVerified: false
            });

            await newUser.save();

            // Generate JWT token
            const token = JWTUtil.generateAccessToken({
                userId: (newUser._id as any).toString(),
                email: newUser.email,
                username: newUser.username
            });

            return {
                user: {
                    id: (newUser._id as any).toString(),
                    username: newUser.username,
                    email: newUser.email,
                    ...(newUser.firstName && { firstName: newUser.firstName }),
                    ...(newUser.lastName && { lastName: newUser.lastName }),
                    ...(newUser.avatar && { avatar: newUser.avatar }),
                    isEmailVerified: newUser.isEmailVerified,
                    ...(newUser.lastLogin && { lastLogin: newUser.lastLogin })
                },
                accessToken: token
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Registration failed');
        }
    }

    async login(userData: LoginDTO): Promise<AuthResponse> {
        try {
            const { email, password } = userData;

            // Find user by email and include password field (hence the +)
            const user = await User.findOne({ email }).select('+password');
            
            if (!user) {
                throw new Error('Invalid email or password');
            }

            // Check if password is correct
            const isPasswordValid = await user.comparePassword(password);
            
            if (!isPasswordValid) {
                throw new Error('Invalid email or password');
            }

            // Update last login
            user.lastLogin = new Date();
            await user.save();

            // Generate JWT token
            const token = JWTUtil.generateAccessToken({
                userId: (user._id as any).toString(),
                email: user.email,
                username: user.username
            });

            return {
                user: {
                    id: (user._id as any).toString(),
                    username: user.username,
                    email: user.email,
                    ...(user.firstName && { firstName: user.firstName }),
                    ...(user.lastName && { lastName: user.lastName }),
                    ...(user.avatar && { avatar: user.avatar }),
                    isEmailVerified: user.isEmailVerified,
                    ...(user.lastLogin && { lastLogin: user.lastLogin })
                },
                accessToken: token
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Login failed');
        }
    }

    async getUserProfile(userId: string): Promise<AuthResponse> {
        try {
            const user = await User.findById(userId);
            
            if (!user) {
                throw new Error('User not found');
            }

            // Generate JWT token for the user
            const token = JWTUtil.generateAccessToken({
                userId: (user._id as any).toString(),
                email: user.email,
                username: user.username
            });

            return {
                user: {
                    id: (user._id as any).toString(),
                    username: user.username,
                    email: user.email,
                    ...(user.firstName && { firstName: user.firstName }),
                    ...(user.lastName && { lastName: user.lastName }),
                    ...(user.avatar && { avatar: user.avatar }),
                    isEmailVerified: user.isEmailVerified,
                    ...(user.lastLogin && { lastLogin: user.lastLogin })
                },
                accessToken: token
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to get user profile');
        }
    }

    async forgotPassword(userData: ForgotPasswordDTO): Promise<{ message: string }> {
        try {
            const { email } = userData;

            // Find user by email
            const user = await User.findOne({ email });
            
            if (!user) {
                throw new Error('Email not found');
            }

            // Generate reset token
            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetTokenExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

            // Save reset token to user
            user.resetToken = resetToken;
            user.resetTokenExpiry = resetTokenExpiry;
            await user.save();

            // In a real application, you would send this token via email
            // For now, we'll just return a success message
            // TODO: Implement email service to send reset link
            
            return {
                message: 'Password reset token generated successfully. Please check your email for reset instructions.'
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to process forgot password request');
        }
    }

    async resetPassword(userData: ResetPasswordDTO): Promise<{ message: string }> {
        try {
            const { token, newPassword } = userData;

            // Find user by reset token and check if token is not expired
            const user = await User.findOne({
                resetToken: token,
                resetTokenExpiry: { $gt: new Date() }
            });

            if (!user) {
                throw new Error('Invalid or expired reset token');
            }

            // Validate new password length
            if (newPassword.length < 6) {
                throw new Error('Password must be at least 6 characters long');
            }

            // Update password
            user.password = newPassword;
            delete user.resetToken;
            delete user.resetTokenExpiry;
            await user.save();

            return {
                message: 'Password reset successfully'
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to reset password');
        }
    }

    async updateProfile(userId: string, userData: UpdateProfileDTO): Promise<AuthResponse> {
        try {
            const user = await User.findById(userId);
            
            if (!user) {
                throw new Error('User not found');
            }

            // Check if username is being updated and if it's already taken by another user
            if (userData.username && userData.username !== user.username) {
                const existingUser = await User.findOne({ username: userData.username });
                if (existingUser && (existingUser._id as any).toString() !== userId) {
                    throw new Error('Username is already taken');
                }
            }

            // Check if email is being updated and if it's already taken by another user
            if (userData.email && userData.email !== user.email) {
                const existingUser = await User.findOne({ email: userData.email });
                if (existingUser && (existingUser._id as any).toString() !== userId) {
                    throw new Error('Email is already in use');
                }
            }

            // Update user fields
            if (userData.username) user.username = userData.username;
            if (userData.email) user.email = userData.email;
            if (userData.firstName !== undefined) user.firstName = userData.firstName;
            if (userData.lastName !== undefined) user.lastName = userData.lastName;
            if (userData.avatar !== undefined) user.avatar = userData.avatar;

            await user.save();

            // Generate new JWT token with updated information
            const token = JWTUtil.generateAccessToken({
                userId: (user._id as any).toString(),
                email: user.email,
                username: user.username
            });

            return {
                user: {
                    id: (user._id as any).toString(),
                    username: user.username,
                    email: user.email,
                    ...(user.firstName && { firstName: user.firstName }),
                    ...(user.lastName && { lastName: user.lastName }),
                    ...(user.avatar && { avatar: user.avatar }),
                    isEmailVerified: user.isEmailVerified,
                    ...(user.lastLogin && { lastLogin: user.lastLogin })
                },
                accessToken: token
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to update profile');
        }
    }

    async changePassword(userId: string, passwordData: ChangePasswordDTO): Promise<{ message: string }> {
        try {
            const { currentPassword, newPassword } = passwordData;

            // Find user with password field
            const user = await User.findById(userId).select('+password');
            
            if (!user) {
                throw new Error('User not found');
            }

            // Verify current password
            const isPasswordValid = await user.comparePassword(currentPassword);
            
            if (!isPasswordValid) {
                throw new Error('Current password is incorrect');
            }

            // Validate new password length
            if (newPassword.length < 6) {
                throw new Error('New password must be at least 6 characters long');
            }

            // Check if new password is same as current
            if (currentPassword === newPassword) {
                throw new Error('New password must be different from current password');
            }

            // Update password
            user.password = newPassword;
            await user.save();

            return {
                message: 'Password changed successfully'
            };
        } catch (error) {
            throw new Error(error instanceof Error ? error.message : 'Failed to change password');
        }
    }
}