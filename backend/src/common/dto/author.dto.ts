import { IsString, IsDateString } from 'class-validator';

export class CreateAuthorDto {
  @IsString()
  fullName: string;

  @IsDateString()
  birthDate: string;
} 