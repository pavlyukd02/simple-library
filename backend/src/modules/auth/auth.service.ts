import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Неверные email или пароль');
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Неверные email или пароль');
    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    const { password: _, ...payload } = user;
    return {
      accessToken: this.jwtService.sign({ sub: user.id, role: user.role, email: user.email }),
      user: payload,
    };
  }
}
