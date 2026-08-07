import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import type {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

import { MessageService } from '../chats/message.service';
import { PresenceService } from '../presence/presence.service';
import { SocketAuthService } from './socket-auth.service';
import { SocketServer } from './socket-server';

interface SendMessagePayload {
  chatId: string;
  text: string;
}

interface HeartbeatPayload {
  activeRoomId?: string | null;
}

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
})
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly socketServer: SocketServer,
    private readonly socketAuthService: SocketAuthService,
    private readonly presenceService: PresenceService,
    private readonly messageService: MessageService,
  ) {}

  afterInit(server: Server) {
    this.socketServer.setServer(server);
  }

  async handleConnection(client: Socket) {
    const userId = await this.socketAuthService.authenticate(client);
    if (!userId) {
      client.disconnect(true);
      return;
    }
    (client.data as { userId?: string }).userId = userId;
    await this.presenceService.registerSocket(userId, client.id);
  }

  async handleDisconnect(client: Socket) {
    await this.presenceService.markDisconnected(client.id);
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SendMessagePayload,
  ) {
    const userId = (client.data as { userId?: string }).userId;
    if (!userId || !data?.chatId || !data?.text) return;

    await this.messageService.sendMessage({
      chatId: data.chatId,
      senderId: userId,
      text: data.text,
    });
  }

  @SubscribeMessage('heartbeat')
  async handleHeartbeat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: HeartbeatPayload,
  ) {
    await this.presenceService.updateHeartbeat(client.id, {
      activeRoomId: data?.activeRoomId ?? null,
    });
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() roomId: string,
  ) {
    if (!roomId) return;
    await this.presenceService.joinRoom(client.id, roomId);
  }

  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(@ConnectedSocket() client: Socket) {
    await this.presenceService.leaveRoom(client.id);
  }
}
