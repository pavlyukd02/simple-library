import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';

@Injectable()
export class PublishersService {
  constructor(private prisma: PrismaService) { }

  async findAll() {
    return this.prisma.publisher.findMany();
  }

  async create(name: string, establishedYear: number) {
    const currentYear = new Date().getFullYear();
    if (establishedYear < 1800 || establishedYear > currentYear) {
      throw new BadRequestException('Недопустимый год основания издательства');
    }

    return this.prisma.publisher.create({
      data: { name, establishedYear },
    });
  }
} 