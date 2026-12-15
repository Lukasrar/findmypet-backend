import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Pet, PetMongooseSchema } from './schemas/pet.schema.js';
import { PetsController } from './pets.controller.js';
import { PetsService } from './pets.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pet.name, schema: PetMongooseSchema }]),
  ],
  controllers: [PetsController],
  providers: [PetsService],
})
export class PetsModule {}
