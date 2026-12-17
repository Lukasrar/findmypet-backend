import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema.js';
import { randomBytes } from 'crypto';

export type PetDocument = HydratedDocument<Pet>;
@Schema({ timestamps: true })
export class Pet {
  @Prop({ required: true, maxlength: 50 })
  name!: string;

  @Prop({ required: true, enum: ['dog', 'cat'] })
  species!: 'dog' | 'cat';

  @Prop({ trim: true, maxlength: 50 })
  breed?: string;

  @Prop({ required: true, enum: ['M', 'F'] })
  sex!: 'M' | 'F';

  @Prop({ min: 0, max: 25 })
  yearsOld?: number;

  @Prop({ enum: ['S', 'M', 'L', 'XL'] })
  size?: 'S' | 'M' | 'L' | 'XL';

  @Prop({ required: true, maxlength: 50 })
  color!: string;

  @Prop({ maxlength: 500 })
  description?: string;

  @Prop({ max: 10000 })
  reward?: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  owner!: Types.ObjectId;

  @Prop()
  archivedAt?: Date;

  @Prop({ type: Types.ObjectId, required: false })
  photoId?: Types.ObjectId;

  @Prop({
    type: String,
    unique: true,
    sparse: true,
    default: () => randomBytes(16).toString('base64url'),
  })
  publicToken?: string;

  @Prop({ type: Date, default: null })
  lostSince?: Date | null;

  @Prop({ type: String, default: null })
  lastSeenLocation?: string | null;

  @Prop({ type: Date, default: null })
  lastSeenAt?: Date | null;
}

export const PetMongooseSchema = SchemaFactory.createForClass(Pet);
