import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../users/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@InjectRepository(UserEntity) private readonly users: Repository<UserEntity>) {
    super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), secretOrKey: process.env['JWT_SECRET'] ?? 'change_me' });
  }
  async validate(payload:{ sub:string }){
    const user = await this.users.findOne({ where:{ id: payload.sub } });
    if (!user) return null;
    return { id:user.id, email:user.email, role:user.role, organizationId:user.organizationId };
  }
}
