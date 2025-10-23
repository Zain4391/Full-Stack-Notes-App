import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/axios';
import type { AuthResponse, LoginFormData, RegisterFormData, ForgotPasswordFormData, ResetPasswordFormData } from '../types/auth';

// Auth API functions
const authApi = {
  login: async (data: LoginFormData): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data.data;
  },

  register: async (data: RegisterFormData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data.data;
  },

  forgotPassword: async (data: ForgotPasswordFormData): Promise<{ message: string }> => {
    const response = await api.post('/auth/forgot-password', data);
    return response.data;
  },

  resetPassword: async (data: ResetPasswordFormData): Promise<{ message: string }> => {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },

  getProfile: async (userId: string): Promise<AuthResponse> => {
    const response = await api.get(`/auth/profile/${userId}`);
    return response.data.data;
  },
};

// Custom hook for authentication
export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      queryClient.setQueryData(['user'], data.user);
      navigate('/dashboard');
    },
  });

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      queryClient.setQueryData(['user'], data.user);
      navigate('/dashboard');
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: authApi.forgotPassword,
  });

  const resetPasswordMutation = useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      navigate('/login');
    },
  });

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    queryClient.clear();
    navigate('/login');
  };

  const isAuthenticated = () => {
    return !!localStorage.getItem('accessToken');
  };

  const getCurrentUser = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  };

  return {
    loginMutation,
    registerMutation,
    forgotPasswordMutation,
    resetPasswordMutation,
    logout,
    isAuthenticated,
    getCurrentUser,
  };
};

// Hook to get current user data
export const useCurrentUser = () => {
  const user = localStorage.getItem('user');
  const parsedUser = user ? JSON.parse(user) : null;

  return useQuery({
    queryKey: ['user'],
    queryFn: () => parsedUser,
    enabled: !!parsedUser,
    initialData: parsedUser,
  });
};
