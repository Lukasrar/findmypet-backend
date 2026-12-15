import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Pet, PetDocument } from './schemas/pet.schema.js';
import { Model, Types } from 'mongoose';
import { CreatePetDto } from './dtos/create-pet.dto.js';
import { UpdatePetDto } from './dtos/update-pet.dto.js';

interface GetPets {
  userId: string;
  filters: {
    archived: boolean;
  };
}

@Injectable()
export class PetsService {
  constructor(
    @InjectModel(Pet.name) private readonly petModel: Model<PetDocument>,
  ) {}

  async create(petBody: CreatePetDto, userId: string) {
    return await this.petModel.create({ ...petBody, owner: userId });
  }

  async get(data: GetPets) {
    const query: Record<string, unknown> = { owner: data.userId };

    if (data.filters.archived) {
      query.archivedAt = { $exists: true, $ne: null };
    } else {
      query.archivedAt = null;
    }

    return this.petModel.find(query).sort({ createdAt: -1 });
  }
  async getById(userId: string, petId: string) {
    if (!Types.ObjectId.isValid(petId)) {
      throw new NotFoundException('Pet not found');
    }

    const petDoc = await this.petModel.findOne({ _id: petId, owner: userId });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    return petDoc;
  }

  async update(userId: string, petId: string, body: UpdatePetDto) {
    if (!Types.ObjectId.isValid(petId)) {
      throw new NotFoundException('Pet not found');
    }

    const petDoc = await this.petModel.findOne({ _id: petId, owner: userId });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    Object.assign(petDoc, body);

    return petDoc.save();
  }
  async archive(userId: string, petId: string) {
    if (!Types.ObjectId.isValid(petId)) {
      throw new NotFoundException('Pet not found');
    }

    const petDoc = await this.petModel.findOne({ _id: petId, owner: userId });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    petDoc.archivedAt = new Date();
    await petDoc.save();
  }
}
