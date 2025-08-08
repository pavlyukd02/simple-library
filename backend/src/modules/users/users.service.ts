import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { User } from './user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async create(userData: Omit<User, 'id'>) {
    const existing = await this.prisma.user.findUnique({ where: { email: userData.email } });
    if (existing) {
      throw new BadRequestException('Пользователь с таким email уже существует');
    }
    const hash = await bcrypt.hash(userData.password, 10);
    return this.prisma.user.create({
      data: { ...userData, password: hash, role: userData.role ?? 'USER' },
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        email: true,
        role: true,
      }
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        email: true,
        role: true,
      }
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        email: true,
        role: true,
      }
    });
    if (!user) throw new NotFoundException('Пользователь не найден');
    return user;
  }

  async update(id: number, data: Partial<User>) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        email: true,
        role: true,
      }
    });
  }

  async remove(id: number): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  // Для аутентификации возвращаем пользователя с паролем
  // Для аутентификации возвращаем пользователя с паролем
  async findByEmail(email: string): Promise<import('@prisma/client').User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async getActiveBorrows(userId: number) {
    return this.prisma.borrowRecord.findMany({
      where: {
        borrowerId: userId,
        returnedAt: null,
      },
      include: {
        book: {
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
        },
      },
    });
  }

  async getAllBorrows(userId: number) {
    return this.prisma.borrowRecord.findMany({
      where: {
        borrowerId: userId,
      },
      include: {
        book: {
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
        },
        borrower: true,
      },
      orderBy: {
        borrowedAt: 'desc',
      },
    });
  }
}
