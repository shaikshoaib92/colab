import { Injectable } from '@nestjs/common';
import { PresenceRepository } from './presence.repository';
import { ONLINE_THRESHOLD_MS, type SocketPresence } from './presence.types';

export interface HeartbeatPayload {
  activeRoomId: string | null;
}

@Injectable()
export class PresenceService {
  constructor(private readonly presenceRepository: PresenceRepository) {}

  async registerSocket(userId: string, socketId: string): Promise<void> {
    await this.presenceRepository.registerSocket(userId, socketId);
  }

  async updateHeartbeat(
    socketId: string,
    payload: HeartbeatPayload,
  ): Promise<void> {
    const userId = await this.presenceRepository.getSocketUser(socketId);
    if (!userId) return;
    await this.presenceRepository.updateHeartbeat(
      userId,
      socketId,
      payload.activeRoomId,
    );
  }

  async joinRoom(socketId: string, roomId: string): Promise<void> {
    const userId = await this.presenceRepository.getSocketUser(socketId);
    if (!userId) return;
    await this.presenceRepository.setActiveRoom(userId, socketId, roomId);
  }

  async leaveRoom(socketId: string): Promise<void> {
    const userId = await this.presenceRepository.getSocketUser(socketId);
    if (!userId) return;
    await this.presenceRepository.clearActiveRoom(userId, socketId);
  }

  async markDisconnected(socketId: string): Promise<void> {
    const userId = await this.presenceRepository.getSocketUser(socketId);
    if (!userId) return;
    await this.presenceRepository.removeSocket(userId, socketId);
  }

  async getPresence(userId: string): Promise<SocketPresence[]> {
    return this.presenceRepository.getUserSockets(userId);
  }

  private isSocketOnline(presence: SocketPresence): boolean {
    return Date.now() - presence.lastSeen <= ONLINE_THRESHOLD_MS;
  }

  async isOnline(userId: string): Promise<boolean> {
    const sockets = await this.getPresence(userId);
    return sockets.some((socket) => this.isSocketOnline(socket));
  }

  async getOnlineSockets(userId: string): Promise<string[]> {
    const sockets = await this.getPresence(userId);
    return sockets
      .filter((socket) => this.isSocketOnline(socket))
      .map((socket) => socket.socketId);
  }

  async getSocketsInRoom(userId: string, roomId: string): Promise<string[]> {
    const sockets = await this.getPresence(userId);
    return sockets
      .filter(
        (socket) =>
          this.isSocketOnline(socket) && socket.activeRoomId === roomId,
      )
      .map((socket) => socket.socketId);
  }
}
