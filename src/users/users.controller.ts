import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard.js';
import * as jwtStrategy from '../auth/jwt.strategy.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { UsersService } from './users.service.js';
import { PatchUsersDto } from './dtos/patch-users.dto.js';
import { PatchUserPasswordDto } from './dtos/patch-user-password.dto.js';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/my-data')
  async getUser(@CurrentUser() user: jwtStrategy.AuthenticatedUser) {
    return this.usersService.findUserByIdAndUserName(
      user.userId,
      user.username,
    );
  }

  @Patch('my-data')
  async patchUser(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Body() body: PatchUsersDto,
  ) {
    return this.usersService.patchUser(user.userId, body);
  }

  @Patch('my-data/password')
  @HttpCode(204)
  async patchUserPassword(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Body() body: PatchUserPasswordDto,
  ) {
    return this.usersService.checkAndUpdateUserPassword(user.userId, body);
  }
}
