import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard.js';
import { PetsService } from './pets.service.js';
import { CreatePetDto } from './dtos/create-pet.dto.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import * as jwtStrategy from '../auth/jwt.strategy.js';
import { UpdatePetDto } from './dtos/update-pet.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import 'multer';
import { MarkLostDto } from '../auth/dtos/mark-lost.dto.js';
import { QrScanService } from '../qr-scan/qr-scan.service.js';

@Controller('pets')
@UseGuards(JwtAuthGuard)
export class PetsController {
  constructor(
    private readonly petsService: PetsService,
    private readonly qrScanService: QrScanService,
  ) {}

  @Post('')
  async createPet(
    @Body() body: CreatePetDto,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    const response = await this.petsService.create(body, user.userId);
    return response;
  }

  //initially we wont have pagination
  @Get('')
  async listAllPets(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Query('archived') archived: string,
  ) {
    const response = await this.petsService.get({
      userId: user.userId,
      filters: { archived: archived === 'true' },
    });

    return response;
  }

  @Get('/:id')
  async getPetById(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const response = await this.petsService.getById(user.userId, id);
    return response;
  }

  @Delete('/:id')
  @HttpCode(204)
  async archivePet(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.petsService.archive(user.userId, id);
  }

  @Patch('/:id')
  async updatePet(
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: UpdatePetDto,
  ) {
    return this.petsService.update(user.userId, id, body);
  }

  @Post('/:id/photo')
  @UseInterceptors(
    FileInterceptor('photo', {
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        const allowed = ['image/jpeg', 'image/png'];
        if (!allowed.includes(file.mimetype)) {
          return callback(
            new BadRequestException('Invalid format. Use JPEG or PNG'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async uploadPhoto(
    @Param('id') petId: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    return this.petsService.uploadPhoto(petId, user.userId, file);
  }

  @Post('/:id/qr/revoke')
  async revokeQr(
    @Param('id') id: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    return this.petsService.revokeQr(id, user.userId);
  }

  @Post('/:id/mark-lost')
  async markLost(
    @Param('id') petId: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
    @Body() body: MarkLostDto,
  ) {
    return this.petsService.markLost(petId, user.userId, body);
  }

  @Post('/:id/unmark-lost')
  async unmarkLost(
    @Param('id') petId: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    return this.petsService.unmarkLost(petId, user.userId);
  }

  @Get('/:id/scans')
  async getScans(
    @Param('id') id: string,
    @CurrentUser() user: jwtStrategy.AuthenticatedUser,
  ) {
    await this.petsService.getById(user.userId, id);

    return this.qrScanService.getScans(id);
  }
}
