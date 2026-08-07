import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationService } from '../notification/notification.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Chat } from './entities/chat.entity';
import { Message } from './entities/message.entity';

@Injectable()
export class MessageService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    private readonly notificationService: NotificationService,
  ) {}

  async sendMessage(createMessageDto: CreateMessageDto): Promise<Message> {
    const message = this.messageRepository.create(createMessageDto);
    const saved = await this.messageRepository.save(message);

    const withSender = (await this.messageRepository.findOne({
      where: { id: saved.id },
      relations: { sender: true },
    })) as Message;

    const chat = await this.chatRepository.findOne({
      where: { id: saved.chatId },
      relations: { chatUsers: { user: true } },
    });

    if (chat) {
      await this.notificationService.notifyNewMessage(withSender, chat);
    }

    return withSender;
  }

  async getMessages(
    chatId: string,
    limit = 50,
    offset = 0,
  ): Promise<Message[]> {
    return this.messageRepository.find({
      where: { chatId },
      relations: { sender: true, receipts: true },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }
}
