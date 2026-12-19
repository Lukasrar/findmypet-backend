import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { Pet } from '../../pets/schemas/pet.schema.js';

export type QrScanDocument = HydratedDocument<QrScan>;

@Schema({ timestamps: true })
export class QrScan {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Pet.name, required: true })
  pet!: Types.ObjectId;

  @Prop({ type: Number, default: null })
  latitude?: number | null;

  @Prop({ type: Number, default: null })
  longitude?: number | null;
}

export const QrScanMongooseSchema = SchemaFactory.createForClass(QrScan);
