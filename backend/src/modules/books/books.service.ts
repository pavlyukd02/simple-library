import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateBookDto, UpdateBookDto, BookQueryDto } from '../../common/dto/book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) { }

  async findAll(query: BookQueryDto) {
    const { page = 1, limit = 10, sortBy = 'title', order = 'asc' } = query;
    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        skip,
        take: limit,
        orderBy: { [sortBy]: order },
        include: {
          publisher: true,
          authors: {
            include: {
              author: true,
            },
          },
          genres: {
            include: {
              genre: true,
            },
          },
        },
      }),
      this.prisma.book.count(),
    ]);

    return {
      books: books.map(book => ({
        ...book,
        authors: book.authors.map(ba => ba.author),
        genres: book.genres.map(bg => bg.genre),
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        publisher: true,
        authors: {
          include: {
            author: true,
          },
        },
        genres: {
          include: {
            genre: true,
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException('Книга не найдена');
    }

    return {
      ...book,
      authors: book.authors.map(ba => ba.author),
      genres: book.genres.map(bg => bg.genre),
    };
  }

  async create(createBookDto: CreateBookDto) {
    const { authorIds, genreIds, ...bookData } = createBookDto;


    const authors = await this.prisma.author.findMany({
      where: { id: { in: authorIds } },
    });

    if (authors.length !== authorIds.length) {
      throw new BadRequestException('Некоторые авторы не найдены');
    }


    const genres = await this.prisma.genre.findMany({
      where: { id: { in: genreIds } },
    });

    if (genres.length !== genreIds.length) {
      throw new BadRequestException('Некоторые жанры не найдены');
    }

    const publisher = await this.prisma.publisher.findUnique({
      where: { id: bookData.publisherId },
    });

    if (!publisher) {
      throw new BadRequestException('Издатель не найден');
    }

    if (!/^\d{10}(\d{3})?$/.test(bookData.isbn)) {
      throw new BadRequestException('Неверный формат ISBN');
    }

    if (new Date(bookData.publishDate) > new Date()) {
      throw new BadRequestException('Дата публикации не может быть в будущем');
    }

    return this.prisma.book.create({
      data: {
        ...bookData,
        publishDate: new Date(bookData.publishDate),
        authors: {
          create: authorIds.map(authorId => ({ authorId })),
        },
        genres: {
          create: genreIds.map(genreId => ({ genreId })),
        },
      },
      include: {
        publisher: true,
        authors: {
          include: {
            author: true,
          },
        },
        genres: {
          include: {
            genre: true,
          },
        },
      },
    });
  }

  async update(id: number, updateBookDto: any) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new NotFoundException('Книга не найдена');
    }

    return this.prisma.book.update({
      where: { id },
      data: updateBookDto,
    });
  }

  async remove(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new NotFoundException('Книга не найдена');
    }
    await this.prisma.book.delete({ where: { id } });
    return { success: true };
  }

  async getBorrowHistory(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        borrowRecords: {
          include: {
            borrower: true,
          },
          orderBy: {
            borrowedAt: 'desc',
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException('Книга не найдена');
    }

    return book.borrowRecords;
  }
} 