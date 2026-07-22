import { IsUUID, IsString, IsOptional } from 'class-validator';

export class CreateMessageDto {
  @IsUUID()
  chatId: string;

  @IsUUID()
  senderId: string;

  @IsString()
  @IsOptional()
  text?: string;
}
