import {
  IsString,
  IsUUID,
  IsOptional,
  IsIn,
  MaxLength,
  IsArray,
} from 'class-validator';

export class CreateChatDto {
  @IsUUID()
  @IsOptional()
  id?: string;

  @IsString()
  @IsIn(['direct', 'group'])
  type: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsUUID()
  createdBy: string;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  userIds?: string[];
}
