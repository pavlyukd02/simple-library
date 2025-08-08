import { Module } from '@nestjs/common';
import { PublishersController } from './publishers.controller';
import { PublishersService } from './publishers.service';
import { PrismaService } from '../../common/services/prisma.service';

@Module({
  controllers: [PublishersController],
  providers: [PublishersService, PrismaService],
})
export class PublishersModule { } 