import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const chatsKeys = {
  mine: ['chats', 'mine'] as const,
};

export const useChats = () => {
  return useQuery({
    queryKey: chatsKeys.mine,
    queryFn: () => api.getMyChats(),
  });
};
