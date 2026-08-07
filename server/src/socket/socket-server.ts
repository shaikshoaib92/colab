import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class SocketServer {
  private server: Server | null = null;

  setServer(server: Server): void {
    this.server = server;
  }

  getServer(): Server | null {
    return this.server;
  }

  emitToSocket(socketId: string, event: string, payload: unknown): void {
    this.server?.to(socketId).emit(event, payload);
  }

  emitToSockets(socketIds: string[], event: string, payload: unknown): void {
    for (const socketId of socketIds) {
      this.emitToSocket(socketId, event, payload);
    }
  }
}
