import { IsString, IsUUID, IsOptional, MaxLength } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsUUID()
  createdBy: string;
}
