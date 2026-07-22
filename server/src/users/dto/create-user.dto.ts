import { IsString, IsUUID, IsOptional, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MaxLength(100)
  firstName!: string;

  @IsString()
  @MaxLength(100)
  lastName!: string;

  @IsString()
  @IsOptional()
  profile?: string;

  @IsUUID()
  organizationId!: string;

  @IsUUID()
  roleId!: string;
}
