import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

import { ChatsService } from './chats/chats.service';

interface SendMessagePayload {
  chatId: string;
  senderId: string;
  text: string;
}

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:5173',
    credentials: true,
  },
})
export class SocketGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatsService: ChatsService) {}

  handleConnection(client: Socket) {
    console.log(`${client.id} connected`);
  }

  handleDisconnect(client: Socket) {
    console.log(`${client.id} disconnected`);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(@MessageBody() data: SendMessagePayload) {
    if (!data?.chatId || !data?.senderId || !data?.text) {
      return;
    }

    const message = await this.chatsService.sendMessage({
      chatId: data.chatId,
      senderId: data.senderId,
      text: data.text,
    });

    this.server.to(data.chatId).emit('newMessage', message);
    this.server.emit('chatsUpdated', { chatId: data.chatId });
  }

  @SubscribeMessage('joinRoom')
  joinRoom(@MessageBody() roomId: string, @ConnectedSocket() client: Socket) {
    client.join(roomId);
  }
}
