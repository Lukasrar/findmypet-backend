import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { PetsService } from '../pets/pets.service.js';
import { QrScanDto } from '../qr-scan/dtos/qr-scan.dto.js';
import { QrScanService } from '../qr-scan/qr-scan.service.js';

@Controller('public')
export class PublicController {
  constructor(
    private readonly petsService: PetsService,
    private readonly qrScanService: QrScanService,
  ) {}

  @Get('pets/:code')
  async getPublicPet(@Param('code') code: string) {
    return this.petsService.getPublicPet(code);
  }

  @Get('/lost-pets')
  async getPublicLostPets() {
    return this.petsService.getLostPets();
  }

  @Post('pets/:code/qr-scan')
  @HttpCode(204)
  async registerScan(@Param('code') code: string, @Body() body: QrScanDto) {
    const pet = await this.petsService.findPetByPublicToken(code);

    await this.qrScanService.registerScan({
      petId: pet._id.toString(),
      latitude: body.latitude,
      longitude: body.longitude,
    });
  }
}
