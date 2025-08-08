import { IsString, IsInt, IsDateString, IsArray, Min, Max, IsOptional } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateBookDto {
  @IsString()
  title: string;

  @IsString()
  isbn: string;

  @IsDateString()
  publishDate: string;

  @IsInt()
  @Min(1)
  copiesTotal: number;

  @IsInt()
  @Min(0)
  copiesAvailable: number;

  @IsInt()
  publisherId: number;

  @IsArray()
  @IsInt({ each: true })
  authorIds: number[];

  @IsArray()
  @IsInt({ each: true })
  genreIds: number[];
}

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  isbn?: string;

  @IsOptional()
  @IsDateString()
  publishDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  copiesTotal?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  copiesAvailable?: number;

  @IsOptional()
  @IsInt()
  publisherId?: number;
}

export class BookQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: 'title' | 'publishDate' = 'title';

  @IsOptional()
  @IsString()
  order?: 'asc' | 'desc' = 'asc';
} 