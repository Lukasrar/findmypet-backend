import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { Model, Types } from 'mongoose';
import { RegisterDto } from '../auth/dtos/register.dto.js';
import { compare, hash } from 'bcrypt';
import { PatchUsersDto } from './dtos/patch-users.dto.js';
import { PatchUserPasswordDto } from './dtos/patch-user-password.dto.js';
const DUPLICATE_KEY_ERROR_CODE = 11000;

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  //we hash the password here because if at some point we start to create users using another service
  // eg AuthService, AuthService wont need to repeat the hashing.
  async createUser(user: RegisterDto) {
    const hashedPassword = await hash(user.password, 10);

    const response = await this.userModel.create({
      ...user,
      password: hashedPassword,
    });

    // Global interceptor (e.g., ClassSerializerInterceptor with @Exclude() on the password field)

    // - It protects the HTTP output of every route at once, including routes you create in the future.
    // - But the hash still circulates inside the app: the service returns it, the controller receives it, and a careless console.log leaks it. The protection only exists at the last door.
    // - And there's a catch: Nest's serializer works with decorated class instances; a Mongoose document isn't one, so you'd have to convert it or build a response entity anyway.
    // - The hash never leaves the data layer. Whoever calls create receives something safe by construction.
    // - The cost: every method that returns a user has to remember to remove it — create today, a findById tomorrow.
    const { password: _pass, ...userWithoutPass } = response.toObject();

    return userWithoutPass;
  }

  async findUserByEmail(email: string) {
    return this.userModel.findOne({ email });
  }

  async findByRecoveryData(email: string, zipCode: string, username: string) {
    return this.userModel.findOne({ email, zipCode, username });
  }

  async updateUserPassword(userId: string, password: string) {
    const hashedPassword = await hash(password, 10);

    return this.userModel.updateOne(
      { _id: userId },
      { $set: { password: hashedPassword } },
    );
  }

  async findUserByIdAndUserName(userId: string, username: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotFoundException();
    }
    return this.userModel
      .findOne({ _id: userId, username: username })
      .select('-password');
  }

  async patchUser(userId: string, body: PatchUsersDto) {
    try {
      if (!Types.ObjectId.isValid(userId)) {
        throw new NotFoundException();
      }

      const user = await this.userModel.findOne({ _id: userId });

      if (!user) {
        throw new NotFoundException();
      }

      const updates = Object.fromEntries(
        Object.entries(body).filter(([, value]) => value !== undefined),
      );
      Object.assign(user, updates);

      return user.save();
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

  async checkAndUpdateUserPassword(userId: string, body: PatchUserPasswordDto) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotFoundException();
    }
    const user = await this.userModel.findOne({ _id: userId });

    if (!user) {
      throw new NotFoundException();
    }

    const validPass = await compare(body.currentPassword, user.password);

    if (!validPass) {
      throw new UnauthorizedException('Incorrect password');
    }

    await this.updateUserPassword(userId, body.newPassword);
  }
}
