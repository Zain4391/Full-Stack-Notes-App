import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/axios';
import type { User } from '../types/auth';

interface UpdateProfileData {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
}

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

const profileApi = {
  updateProfile: async (data: UpdateProfileData): Promise<User> => {
    const response = await api.put('/auth/profile', data);
    return response.data.data.user;
  },
  changePassword: async (data: ChangePasswordData): Promise<{ message: string }> => {
    const response = await api.post('/auth/change-password', data);
    return response.data;
  },
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: profileApi.updateProfile,
    onSuccess: (data) => {
      // Update the user in the query cache
      queryClient.setQueryData(['user'], data);
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(data));
    },
  });

  return {
    updateProfile: mutation.mutate,
    isUpdating: mutation.isPending,
    error: mutation.error,
  };
};

export const useChangePassword = () => {
  const mutation = useMutation({
    mutationFn: profileApi.changePassword,
  });

  return {
    changePassword: mutation.mutate,
    isChanging: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};
