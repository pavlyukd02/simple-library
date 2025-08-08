import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateAuthorDto } from '../../common/dto/author.dto';

@Injectable()
export class AuthorsService {
  constructor(private prisma: PrismaService) { }

  async findAll() {
    return this.prisma.author.findMany({
      include: {
        books: {
          include: {
            book: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const author = await this.prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          include: {
            book: true,
          },
        },
      },
    });

    if (!author) {
      throw new NotFoundException('Автор не найден');
    }

    return {
      ...author,
      books: author.books.map(ba => ba.book),
    };
  }

  async create(createAuthorDto: CreateAuthorDto) {
    const { fullName, birthDate } = createAuthorDto;


    if (new Date(birthDate) >= new Date()) {
      throw new BadRequestException('Дата рождения не может быть в будущем');
    }

    return this.prisma.author.create({
      data: {
        fullName,
        birthDate: new Date(birthDate),
      },
    });
  }

  async getAuthorBooks(id: number) {
    const author = await this.prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          include: {
            book: {
              include: {
                publisher: true,
                genres: {
                  include: {
                    genre: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!author) {
      throw new NotFoundException('Автор не найден');
    }

    return author.books.map(ba => ({
      ...ba.book,
      genres: ba.book.genres.map(bg => bg.genre),
    }));
  }
} 