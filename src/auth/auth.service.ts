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
const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '30d';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private async signAccessToken(userId: string, username: string) {
    return this.jwtService.signAsync(
      { sub: userId, username, type: 'access' },
      { expiresIn: ACCESS_TOKEN_TTL },
    );
  }

  private async signRefreshToken(userId: string, username: string) {
    return this.jwtService.signAsync(
      { sub: userId, username, type: 'refresh' },
      { expiresIn: REFRESH_TOKEN_TTL },
    );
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
        const userId = user._id.toString();
        const [accessToken, refreshToken] = await Promise.all([
          this.signAccessToken(userId, user.username),
          this.signRefreshToken(userId, user.username),
        ]);
        return { accessToken, refreshToken, data: userWithoutPass };
      }

      throw new UnauthorizedException('Incorrect email or password');
    } catch (error) {
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync<{
        sub: string;
        username: string;
        type: 'access' | 'refresh';
      }>(refreshToken);

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const accessToken = await this.signAccessToken(payload.sub, payload.username);
      return { accessToken };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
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
