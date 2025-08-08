import { IsInt, Min } from 'class-validator';

export class BorrowBookDto {
  @IsInt()
  bookId: number;

  @IsInt()
  borrowerId: number;
}

export class ReturnBookDto {
  @IsInt()
  bookId: number;

  @IsInt()
  borrowerId: number;
} 