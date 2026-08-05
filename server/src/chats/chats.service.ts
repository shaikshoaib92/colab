import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { Chat } from './entities/chat.entity';
import { ChatUser } from './entities/chat-user.entity';
import { Message } from './entities/message.entity';
import { MessageReceipt } from './entities/message-receipt.entity';
import { CreateChatDto } from './dto/create-chat.dto';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class ChatsService {
  constructor(
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,
    @InjectRepository(ChatUser)
    private readonly chatUserRepository: Repository<ChatUser>,
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(MessageReceipt)
    private readonly messageReceiptRepository: Repository<MessageReceipt>,
  ) {}

  async createChat(createChatDto: CreateChatDto): Promise<Chat | null> {
    const { userIds = [], id, ...chatData } = createChatDto;

    if (id) {
      const existing = await this.chatRepository.findOne({ where: { id } });
      if (existing) {
        return this.findOne(id);
      }
    }

    const chat = this.chatRepository.create({
      id: id ?? randomUUID(),
      ...chatData,
    });
    const savedChat = await this.chatRepository.save(chat);

    const memberIds = Array.from(new Set([chatData.createdBy, ...userIds]));
    if (memberIds.length) {
      const chatUsers = memberIds.map((userId) =>
        this.chatUserRepository.create({
          chatId: savedChat.id,
          userId,
        }),
      );
      await this.chatUserRepository.save(chatUsers);
    }

    return this.findOne(savedChat.id);
  }

  async findAll(): Promise<Chat[]> {
    return this.chatRepository.find({
      relations: { chatUsers: { user: true }, creator: true },
    });
  }

  async findOne(id: string): Promise<Chat | null> {
    return this.chatRepository.findOne({
      where: { id },
      relations: { chatUsers: { user: true }, creator: true },
    });
  }

  async findByUser(userId: string): Promise<Chat[]> {
    const chatUsers = await this.chatUserRepository.find({
      where: { userId },
      relations: { chat: { chatUsers: { user: true }, creator: true } },
    });
    return chatUsers.map((cu) => cu.chat);
  }

  async addUsers(chatId: string, userIds: string[]): Promise<ChatUser[]> {
    const chatUsers = userIds.map((userId) =>
      this.chatUserRepository.create({ chatId, userId }),
    );
    return this.chatUserRepository.save(chatUsers);
  }

  async removeUser(chatId: string, userId: string): Promise<void> {
    await this.chatUserRepository.update(
      { chatId, userId },
      { leftAt: new Date() },
    );
  }

  async sendMessage(createMessageDto: CreateMessageDto): Promise<Message> {
    const message = this.messageRepository.create(createMessageDto);
    const saved = await this.messageRepository.save(message);
    return this.messageRepository.findOne({
      where: { id: saved.id },
      relations: { sender: true },
    }) as Promise<Message>;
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

  async markDelivered(
    messageId: string,
    userId: string,
  ): Promise<MessageReceipt> {
    const existing = await this.messageReceiptRepository.findOne({
      where: { messageId, userId },
    });

    if (existing) {
      existing.status = 'delivered';
      existing.deliveredAt = new Date();
      return this.messageReceiptRepository.save(existing);
    }

    const receipt = this.messageReceiptRepository.create({
      messageId,
      userId,
      status: 'delivered',
      deliveredAt: new Date(),
    });
    return this.messageReceiptRepository.save(receipt);
  }

  async markRead(messageId: string, userId: string): Promise<MessageReceipt> {
    const existing = await this.messageReceiptRepository.findOne({
      where: { messageId, userId },
    });

    if (existing) {
      existing.status = 'read';
      existing.readAt = new Date();
      return this.messageReceiptRepository.save(existing);
    }

    const receipt = this.messageReceiptRepository.create({
      messageId,
      userId,
      status: 'read',
      readAt: new Date(),
    });
    return this.messageReceiptRepository.save(receipt);
  }
}
