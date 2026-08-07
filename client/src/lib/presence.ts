let activeRoomId: string | null = null;

export const getActiveRoomId = () => activeRoomId;

export const setActiveRoomId = (chatId: string | null) => {
  activeRoomId = chatId;
};
