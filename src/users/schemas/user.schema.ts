import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, maxlength: 100 })
  name!: string;

  @Prop({ required: true, unique: true, trim: true, maxlength: 50 })
  username!: string;

  @Prop({ required: true, unique: true, maxlength: 50 })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({
    required: true,
    trim: true,
    maxlength: 16,
    match: /^\+[1-9]\d{1,14}$/,
  })
  phoneNumber!: string;

  @Prop({ required: true, maxlength: 50 })
  city!: string;

  @Prop({ required: true, maxlength: 50 })
  zipCode!: string;

  @Prop({ required: true, maxlength: 4 })
  language: string;
}

export const UserMongooseSchema = SchemaFactory.createForClass(User);
