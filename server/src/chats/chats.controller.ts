import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ChatsService } from './chats.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { CreateMessageDto } from './dto/create-message.dto';

@Controller('chats')
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Post()
  createChat(@Body() createChatDto: CreateChatDto) {
    return this.chatsService.createChat(createChatDto);
  }

  @Get()
  findAll() {
    return this.chatsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.chatsService.findOne(id);
  }

  @Get('user/:userId')
  findByUser(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.chatsService.findByUser(userId);
  }

  @Post(':id/users')
  addUsers(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('userIds') userIds: string[],
  ) {
    return this.chatsService.addUsers(id, userIds);
  }

  @Post(':chatId/users/:userId/remove')
  removeUser(
    @Param('chatId', ParseUUIDPipe) chatId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.chatsService.removeUser(chatId, userId);
  }

  @Post('messages')
  sendMessage(@Body() createMessageDto: CreateMessageDto) {
    return this.chatsService.sendMessage(createMessageDto);
  }

  @Get(':chatId/messages')
  getMessages(
    @Param('chatId', ParseUUIDPipe) chatId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.chatsService.getMessages(chatId, limit, offset);
  }

  @Post('messages/:messageId/deliver')
  markDelivered(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @Body('userId') userId: string,
  ) {
    return this.chatsService.markDelivered(messageId, userId);
  }

  @Post('messages/:messageId/read')
  markRead(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @Body('userId') userId: string,
  ) {
    return this.chatsService.markRead(messageId, userId);
  }
}
