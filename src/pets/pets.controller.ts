import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard.js';
import { PetsService } from './pets.service.js';
import { CreatePetDto } from './dtos/create-pet.dto.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import * as jwtStrategy from '../auth/jwt.strategy.js';
import { UpdatePetDto } from './dtos/update-pet.dto.js';

@Controller('pets')
@UseGuards(JwtAuthGuard)
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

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
}
