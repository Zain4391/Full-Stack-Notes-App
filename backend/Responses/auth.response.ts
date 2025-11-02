export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    isEmailVerified: boolean;
    lastLogin?: Date;
  };
  accessToken: string;
}