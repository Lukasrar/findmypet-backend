import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Pet, PetMongooseSchema } from './schemas/pet.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pet.name, schema: PetMongooseSchema }]),
  ],
})
export class PetsModule {}
