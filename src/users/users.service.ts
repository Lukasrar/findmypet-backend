import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { Model } from 'mongoose';
import { RegisterDto } from '../auth/dtos/register.dto.js';
import { hash } from 'bcrypt';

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
}
