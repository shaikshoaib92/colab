import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export const messagesKeys = {
  list: (chatId: string) => ['chats', chatId, 'messages'] as const,
};

export const useMessages = (chatId: string) => {
  return useQuery({
    queryKey: messagesKeys.list(chatId),
    queryFn: () => api.getMessages(chatId),
  });
};
