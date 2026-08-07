import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationModule } from '../notification/notification.module';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { MessageService } from './message.service';
import { Chat } from './entities/chat.entity';
import { ChatUser } from './entities/chat-user.entity';
import { Message } from './entities/message.entity';
import { MessageReceipt } from './entities/message-receipt.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Chat, ChatUser, Message, MessageReceipt]),
    NotificationModule,
  ],
  controllers: [ChatsController],
  providers: [ChatsService, MessageService],
  exports: [ChatsService, MessageService],
})
export class ChatsModule {}
