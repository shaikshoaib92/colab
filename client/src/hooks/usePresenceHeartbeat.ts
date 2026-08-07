import { useEffect } from 'react';
import { socket } from '@/lib/sockets';
import { getActiveRoomId } from '@/lib/presence';

const HEARTBEAT_INTERVAL_MS = 10_000;

export const usePresenceHeartbeat = () => {
  useEffect(() => {
    const sendHeartbeat = () => {
      socket.emit('heartbeat', { activeRoomId: getActiveRoomId() });
    };

    socket.on('connect', sendHeartbeat);
    if (socket.connected) sendHeartbeat();
    const interval = window.setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);

    return () => {
      socket.off('connect', sendHeartbeat);
      window.clearInterval(interval);
    };
  }, []);
};
