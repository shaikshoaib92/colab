import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ChatsModule } from '../chats/chats.module';
import { PresenceModule } from '../presence/presence.module';
import { SocketAuthService } from './socket-auth.service';
import { SocketGateway } from './socket.gateway';
import { SocketServerModule } from './socket-server.module';

@Module({
  imports: [SocketServerModule, AuthModule, ChatsModule, PresenceModule],
  providers: [SocketGateway, SocketAuthService],
})
export class SocketModule {}
