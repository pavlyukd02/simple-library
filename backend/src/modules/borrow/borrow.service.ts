import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { BorrowBookDto, ReturnBookDto } from '../../common/dto/borrow.dto';

@Injectable()
export class BorrowService {
  constructor(private prisma: PrismaService) { }

  async borrowBook(borrowDto: BorrowBookDto) {
    const { bookId, borrowerId } = borrowDto;

    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Книга не найдена');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: borrowerId },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (book.copiesAvailable <= 0) {
      throw new BadRequestException('Книга недоступна для заимствования');
    }

    const activeBorrows = await this.prisma.borrowRecord.count({
      where: {
        borrowerId,
        returnedAt: null,
      },
    });

    if (activeBorrows >= 5) {
      throw new BadRequestException('Достигнут лимит активных заимствований (5 книг)');
    }

    const existingBorrow = await this.prisma.borrowRecord.findFirst({
      where: {
        bookId,
        borrowerId,
        returnedAt: null,
      },
    });

    if (existingBorrow) {
      throw new BadRequestException('Вы уже заимствовали эту книгу');
    }

    const [borrowRecord] = await this.prisma.$transaction([
      this.prisma.borrowRecord.create({
        data: {
          bookId,
          borrowerId,
        },
        include: {
          book: true,
          borrower: true,
        },
      }),
      this.prisma.book.update({
        where: { id: bookId },
        data: {
          copiesAvailable: {
            decrement: 1,
          },
        },
      }),
    ]);

    return borrowRecord;
  }

  async returnBook(returnDto: ReturnBookDto) {
    const { bookId, borrowerId } = returnDto;

    const borrowRecord = await this.prisma.borrowRecord.findFirst({
      where: {
        bookId,
        borrowerId,
        returnedAt: null,
      },
      include: {
        book: true,
        borrower: true,
      },
    });

    if (!borrowRecord) {
      throw new BadRequestException('Активное заимствование не найдено');
    }

    const [updatedBorrowRecord] = await this.prisma.$transaction([
      this.prisma.borrowRecord.update({
        where: { id: borrowRecord.id },
        data: {
          returnedAt: new Date(),
        },
        include: {
          book: true,
          borrower: true,
        },
      }),
      this.prisma.book.update({
        where: { id: bookId },
        data: {
          copiesAvailable: {
            increment: 1,
          },
        },
      }),
    ]);

    return updatedBorrowRecord;
  }
} 