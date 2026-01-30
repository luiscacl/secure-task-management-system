import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { LoginRequest, LoginResponse, User } from '@lcc/data';
import { UserEntity } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService, @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>) {}

  async login(body: LoginRequest): Promise<LoginResponse> {
    const user = await this.users.findOne({ where:{ email: body.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const accessToken = await this.jwt.signAsync({ sub: user.id });
    const safeUser: User = { id: user.id, email: user.email, role: user.role, organizationId: user.organizationId };
    return { accessToken, user: safeUser };
  }
}
