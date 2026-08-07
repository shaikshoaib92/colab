import { Injectable } from '@nestjs/common';
import type { Chat } from '../chats/entities/chat.entity';
import type { Message } from '../chats/entities/message.entity';
import { PresenceService } from '../presence/presence.service';
import { SocketServer } from '../socket/socket-server';
import type { NotificationPayload } from './notification.types';

@Injectable()
export class NotificationService {
  constructor(
    private readonly presenceService: PresenceService,
    private readonly socketServer: SocketServer,
  ) {}

  async notifyNewMessage(message: Message, chat: Chat): Promise<void> {
    const payload = this.buildPayload(message);

    const senderSockets = await this.presenceService.getSocketsInRoom(
      message.senderId,
      chat.id,
    );
    this.socketServer.emitToSockets(senderSockets, 'newMessage', message);

    for (const chatUser of chat.chatUsers) {
      if (chatUser.userId === message.senderId) continue;

      const online = await this.presenceService.isOnline(chatUser.userId);
      if (!online) {
        continue; // offline: future push/email delivery hooks here
      }

      const inRoom = await this.presenceService.getSocketsInRoom(
        chatUser.userId,
        chat.id,
      );

      if (inRoom.length > 0) {
        this.socketServer.emitToSockets(inRoom, 'newMessage', message);
      } else {
        const onlineSockets = await this.presenceService.getOnlineSockets(
          chatUser.userId,
        );
        this.socketServer.emitToSockets(onlineSockets, 'chatUpdated', {
          chatId: chat.id,
        });
        this.socketServer.emitToSockets(onlineSockets, 'notification', payload);
      }
    }
  }

  private buildPayload(message: Message): NotificationPayload {
    const sender = message.sender;
    const senderName = sender
      ? `${sender.firstName} ${sender.lastName}`.trim()
      : 'Unknown';

    return {
      chatId: message.chatId,
      messageId: message.id,
      senderId: message.senderId,
      senderName,
      preview: message.text?.slice(0, 100) ?? '',
      createdAt: new Date(message.createdAt).toISOString(),
    };
  }
}
