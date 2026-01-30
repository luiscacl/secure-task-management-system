import { Body, Controller, Post } from '@nestjs/common';

import { LoginRequest } from '@lcc/data';

import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() body: LoginRequest) {
    return this.auth.login(body);
  }
}
