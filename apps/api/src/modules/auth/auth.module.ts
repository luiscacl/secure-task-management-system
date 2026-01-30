import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../users/entities/user.entity';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports:[
    TypeOrmModule.forFeature([UserEntity]),
    PassportModule,
    JwtModule.register({ secret: process.env['JWT_SECRET'] ?? 'change_me', signOptions:{ expiresIn:'8h' } }),
  ],
  providers:[AuthService, JwtStrategy],
  controllers:[AuthController],
  exports:[JwtModule],
})
export class AuthModule {}
