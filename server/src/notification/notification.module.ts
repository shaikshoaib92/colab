import { Module } from '@nestjs/common';
import { PresenceModule } from '../presence/presence.module';
import { SocketServerModule } from '../socket/socket-server.module';
import { NotificationService } from './notification.service';

@Module({
  imports: [PresenceModule, SocketServerModule],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
