import { Module } from '@nestjs/common';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BooksModule } from './modules/books/books.module';
import { AuthorsModule } from './modules/authors/authors.module';
import { GenresModule } from './modules/genres/genres.module';
import { PublishersModule } from './modules/publishers/publishers.module';
import { BorrowModule } from './modules/borrow/borrow.module';
import { PrismaService } from './common/services/prisma.service';

@Module({
  imports: [UsersModule, AuthModule,
    BooksModule,
    AuthorsModule,
    GenresModule,
    PublishersModule,
    BorrowModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule { }
