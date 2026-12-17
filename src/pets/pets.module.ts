import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Pet, PetMongooseSchema } from './schemas/pet.schema.js';
import { PetsController } from './pets.controller.js';
import { PetsService } from './pets.service.js';
import { PhotosController } from '../photos/photos.controller.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pet.name, schema: PetMongooseSchema }]),
  ],
  controllers: [PetsController, PhotosController],
  providers: [PetsService],
})
export class PetsModule {}
