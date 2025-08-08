import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../common/services/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  borrowRecord: {
    findMany: jest.fn(),
  },
};

describe('UsersService', () => {
  let service: UsersService;
  let prisma: typeof mockPrisma;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prisma = module.get(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should throw if user exists', async () => {
      prisma.user.findUnique.mockResolvedValueOnce({ id: 1 });
      await expect(service.create({ name: 'a', email: 'a@a.a', password: 'p' } as any)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should call prisma.user.findMany', async () => {
      await service.findAll();
      expect(prisma.user.findMany).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should throw if not found', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(null);
      await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getActiveBorrows', () => {
    it('should call prisma.borrowRecord.findMany with correct params', async () => {
      await service.getActiveBorrows(42);
      expect(prisma.borrowRecord.findMany).toHaveBeenCalledWith({
        where: { borrowerId: 42, returnedAt: null },
        include: { book: true },
      });
    });
  });
});
