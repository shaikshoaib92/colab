import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../common/redis/redis.module';
import { SOCKET_TTL_SECONDS, type SocketPresence } from './presence.types';

@Injectable()
export class PresenceRepository {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private userKey(userId: string): string {
    return `presence:user:${userId}`;
  }

  private socketKey(socketId: string): string {
    return `presence:socket:${socketId}`;
  }

  private serialize(presence: SocketPresence): string {
    return JSON.stringify(presence);
  }

  private deserialize(raw: string): SocketPresence {
    return JSON.parse(raw) as SocketPresence;
  }

  async registerSocket(userId: string, socketId: string): Promise<void> {
    await this.redis.hset(
      this.userKey(userId),
      socketId,
      this.serialize({
        socketId,
        activeRoomId: null,
        lastSeen: Date.now(),
      }),
    );
    await this.redis.set(
      this.socketKey(socketId),
      userId,
      'EX',
      SOCKET_TTL_SECONDS,
    );
  }

  async updateHeartbeat(
    userId: string,
    socketId: string,
    activeRoomId: string | null,
  ): Promise<void> {
    const raw = await this.redis.hget(this.userKey(userId), socketId);
    const presence: SocketPresence = raw
      ? this.deserialize(raw)
      : { socketId, activeRoomId: null, lastSeen: Date.now() };
    presence.lastSeen = Date.now();
    presence.activeRoomId = activeRoomId;
    await this.redis.hset(
      this.userKey(userId),
      socketId,
      this.serialize(presence),
    );
    await this.redis.expire(this.socketKey(socketId), SOCKET_TTL_SECONDS);
  }

  async setActiveRoom(
    userId: string,
    socketId: string,
    roomId: string,
  ): Promise<void> {
    const raw = await this.redis.hget(this.userKey(userId), socketId);
    if (!raw) return;
    const presence = this.deserialize(raw);
    presence.activeRoomId = roomId;
    presence.lastSeen = Date.now();
    await this.redis.hset(
      this.userKey(userId),
      socketId,
      this.serialize(presence),
    );
  }

  async clearActiveRoom(userId: string, socketId: string): Promise<void> {
    const raw = await this.redis.hget(this.userKey(userId), socketId);
    if (!raw) return;
    const presence = this.deserialize(raw);
    presence.activeRoomId = null;
    presence.lastSeen = Date.now();
    await this.redis.hset(
      this.userKey(userId),
      socketId,
      this.serialize(presence),
    );
  }

  async getUserSockets(userId: string): Promise<SocketPresence[]> {
    const entries = await this.redis.hgetall(this.userKey(userId));
    return Object.values(entries).map((raw) => this.deserialize(raw));
  }

  async getSocketUser(socketId: string): Promise<string | null> {
    return this.redis.get(this.socketKey(socketId));
  }

  async removeSocket(userId: string, socketId: string): Promise<void> {
    await this.redis.hdel(this.userKey(userId), socketId);
    await this.redis.del(this.socketKey(socketId));
    const remaining = await this.redis.hlen(this.userKey(userId));
    if (remaining === 0) {
      await this.redis.del(this.userKey(userId));
    }
  }
}
