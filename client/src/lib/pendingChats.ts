export interface PendingChatInfo {
  otherUserId: string;
  otherName: string;
}

const STORAGE_KEY = 'colab.pendingChats';

const load = (): Record<string, PendingChatInfo> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PendingChatInfo>) : {};
  } catch {
    return {};
  }
};

const persist = (chats: Record<string, PendingChatInfo>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch {
    // ignore storage errors
  }
};

export const registerPendingChat = (
  chatId: string,
  info: PendingChatInfo,
) => {
  const chats = load();
  chats[chatId] = info;
  persist(chats);
};

export const getPendingChat = (chatId: string): PendingChatInfo | null => {
  return load()[chatId] ?? null;
};

export const removePendingChat = (chatId: string) => {
  const chats = load();
  delete chats[chatId];
  persist(chats);
};
