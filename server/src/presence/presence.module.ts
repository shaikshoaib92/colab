import { Module } from '@nestjs/common';
import { RedisModule } from '../common/redis/redis.module';
import { PresenceRepository } from './presence.repository';
import { PresenceService } from './presence.service';

@Module({
  imports: [RedisModule],
  providers: [PresenceRepository, PresenceService],
  exports: [PresenceService],
})
export class PresenceModule {}
