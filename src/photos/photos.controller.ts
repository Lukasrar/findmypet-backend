import { Controller, Get, Param, StreamableFile } from '@nestjs/common';
import { PetsService } from '../pets/pets.service.js';

@Controller('photos')
export class PhotosController {
  constructor(private readonly petsService: PetsService) {}

  @Get(':photoId')
  async getPhoto(@Param('photoId') photoId: string) {
    const { stream, contentType } = await this.petsService.getPhoto(photoId);
    return new StreamableFile(stream, { type: contentType });
  }
}
