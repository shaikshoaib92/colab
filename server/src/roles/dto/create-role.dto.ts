import {
  IsString,
  IsUUID,
  IsOptional,
  IsArray,
  MaxLength,
} from 'class-validator';

export class CreateRoleDto {
  @IsUUID()
  organizationId: string;

  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  permissionIds?: string[];
}
