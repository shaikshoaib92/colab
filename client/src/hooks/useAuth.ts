import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { validateLoginForm } from '../utils/validators';
import { api } from '../services/api';
import type { AuthResponse } from '../types';

export const authKeys = {
  profile: ['auth', 'profile'] as const,
};

export const useProfile = () => {
  return useQuery({
    queryKey: authKeys.profile,
    queryFn: () => api.getProfile(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      api.login(credentials),
    onSuccess: (data: AuthResponse) => {
      queryClient.setQueryData(authKeys.profile, data.user);
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.logout(),
    onSuccess: () => {
      queryClient.setQueryData(authKeys.profile, null);
    },
  });
};

interface LoginFormState {
  email: string;
  password: string;
}

interface LoginFormErrors {
  email?: string;
  password?: string;
}

export const useLoginForm = () => {
  const [formData, setFormData] = useState<LoginFormState>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const loginMutation = useLogin();
  const navigate = useNavigate();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LoginFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateLoginForm(formData.email, formData.password);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    await loginMutation.mutateAsync({ email: formData.email, password: formData.password });
    navigate('/dashboard');
  };

  return {
    formData,
    errors,
    isLoading: loginMutation.isPending,
    authError: loginMutation.error?.message ?? null,
    handleChange,
    handleSubmit,
  };
};
