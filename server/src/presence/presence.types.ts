export interface SocketPresence {
  socketId: string;
  activeRoomId: string | null;
  lastSeen: number;
}

export const ONLINE_THRESHOLD_MS = 30_000;
export const SOCKET_TTL_SECONDS = 60;
