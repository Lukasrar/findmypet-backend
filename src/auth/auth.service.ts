import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dtos/register.dto.js';
import { compare } from 'bcrypt';
import { ForgotPasswordDto } from './dtos/forgot-password.dto.js';

const DUPLICATE_KEY_ERROR_CODE = 11000;

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private async signToken(userId: string, username: string) {
    return this.jwtService.signAsync({ sub: userId, username });
  }

  async signup(user: RegisterDto) {
    try {
      const response = await this.userService.createUser({
        ...user,
        language: user.language ?? 'en',
      });

      return response;
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === DUPLICATE_KEY_ERROR_CODE
      ) {
        throw new ConflictException('Email or Username already in use.');
      }
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  async signin(email: string, password: string) {
    try {
      const mongoUser = await this.userService.findUserByEmail(email);

      if (!mongoUser) {
        throw new UnauthorizedException('Incorrect email or password');
      }

      const user = mongoUser.toObject();

      const { password: _pass, ...userWithoutPass } = user;

      const validPass = await compare(password, user.password);

      if (validPass) {
        const token = await this.signToken(user._id.toString(), user.username);
        return { accessToken: token, data: userWithoutPass };
      }

      throw new UnauthorizedException('Incorrect email or password');
    } catch (error) {
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  async forgotPassword(data: ForgotPasswordDto) {
    const user = await this.userService.findByRecoveryData(
      data.email,
      data.zipCode,
      data.username,
    );

    if (!user) {
      throw new UnauthorizedException('Information does not match');
    }

    await this.userService.updateUserPassword(
      user._id.toString(),
      data.password,
    );
  }
}
