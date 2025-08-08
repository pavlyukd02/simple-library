import { Controller, Post, Body } from '@nestjs/common';
import { BorrowService } from './borrow.service';
import { BorrowBookDto, ReturnBookDto } from '../../common/dto/borrow.dto';

@Controller()
export class BorrowController {
  constructor(private readonly borrowService: BorrowService) { }

  @Post('borrow')
  borrowBook(@Body() borrowDto: BorrowBookDto) {
    return this.borrowService.borrowBook(borrowDto);
  }

  @Post('return')
  returnBook(@Body() returnDto: ReturnBookDto) {
    return this.borrowService.returnBook(returnDto);
  }
} 