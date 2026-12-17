import { Controller, Get, Param } from '@nestjs/common';
import { PetsService } from '../pets/pets.service.js';

@Controller('public')
export class PublicController {
  constructor(private readonly petsService: PetsService) {}

  @Get('pets/:code')
  getPublicPet(@Param('code') code: string) {
    return this.petsService.getPublicPet(code);
  }
}
