import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from './auth.guard.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import type { AuthenticatedUser } from './jwt.strategy.js';
import { RegisterDto } from './dtos/register.dto.js';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';
import { ForgotPasswordDto } from './dtos/forgot-password.dto.js';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { FIFTEEN_MINUTES } from '../util/index.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(JwtAuthGuard)
  @Get('/whoami')
  whoAmI(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }

  @Post('/signup')
  async signup(@Body() body: RegisterDto) {
    const response = await this.authService.signup(body);
    return response;
  }

  @Post('/signin')
  async signin(@Body() body: { email: string; password: string }) {
    const response = await this.authService.signin(body.email, body.password);
    return response;
  }

  @Post('/refresh')
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refresh(body.refreshToken);
  }

  @Post('/forgot-password')
  @HttpCode(204)
  @UseGuards(ThrottlerGuard)
  @Throttle({ 'forgot-password': { limit: 5, ttl: FIFTEEN_MINUTES } })
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    return this.authService.forgotPassword(body);
  }
}
