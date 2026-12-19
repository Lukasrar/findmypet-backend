import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Pet, PetDocument } from './schemas/pet.schema.js';
import { Model, Types } from 'mongoose';
import { CreatePetDto } from './dtos/create-pet.dto.js';
import { UpdatePetDto } from './dtos/update-pet.dto.js';
import sharp from 'sharp';
import { GridFSBucket } from 'mongodb';
import type { Connection } from 'mongoose';
import { randomBytes } from 'crypto';
import { MarkLostDto } from '../auth/dtos/mark-lost.dto.js';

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
    @InjectConnection() private connection: Connection,
  ) {}

  async create(petBody: CreatePetDto, userId: string) {
    const amount = await this.petModel.countDocuments({
      owner: userId,
      archivedAt: null,
    });

    if (amount >= 10) {
      throw new UnprocessableEntityException(
        'Pet limit reached: maximum of 10 active pets',
      );
    }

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

    const updates = Object.fromEntries(
      Object.entries(body).filter(([, value]) => value !== undefined),
    );
    Object.assign(petDoc, updates);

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

  private getPhotoBucket() {
    return new GridFSBucket(this.connection.db!, { bucketName: 'petPhotos' });
  }

  async uploadPhoto(petId: string, ownerId: string, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Upload a file!');
    }

    const petDoc = await this.petModel.findOne({ _id: petId, owner: ownerId });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    let resizedPhoto: Buffer;

    try {
      resizedPhoto = await sharp(file.buffer)
        .rotate()
        .resize({
          width: 1024,
          height: 1024,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .toBuffer();
    } catch (error) {
      throw new BadRequestException('Invalid format. Use JPEG or PNG');
    }

    const bucket = this.getPhotoBucket();

    const uploadStream = bucket.openUploadStream(file.originalname, {
      metadata: {
        petId: petDoc.id,
        ownerId,
        contentType: file.mimetype,
      },
    });

    await new Promise<void>((resolve, reject) => {
      uploadStream.on('error', reject);
      uploadStream.on('finish', resolve);
      uploadStream.end(resizedPhoto);
    });

    const oldPhotoId = petDoc.photoId;

    petDoc.photoId = uploadStream.id;
    await petDoc.save();

    if (oldPhotoId) {
      await bucket.delete(oldPhotoId);
    }

    return petDoc;
  }

  async getPhoto(photoId: string) {
    if (!Types.ObjectId.isValid(photoId)) {
      throw new NotFoundException();
    }

    const id = new Types.ObjectId(photoId);
    const bucket = this.getPhotoBucket();

    const file = await bucket.find({ _id: id }).next();

    if (!file) {
      throw new NotFoundException();
    }

    return {
      stream: bucket.openDownloadStream(id),
      contentType: file.metadata?.contentType ?? 'image/jpeg',
    };
  }

  async revokeQr(petId: string, ownerId: string) {
    const petDoc = await this.petModel.findOne({
      _id: petId,
      owner: ownerId,
    });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    petDoc.publicToken = randomBytes(16).toString('base64url');
    await petDoc.save();

    return { publicToken: petDoc.publicToken };
  }

  async markLost(petId: string, ownerId: string, dto: MarkLostDto) {
    const petDoc = await this.petModel.findOne({ _id: petId, owner: ownerId });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    if (!petDoc.lostSince) {
      petDoc.lostSince = new Date();
    }

    petDoc.lastSeenLocation = dto.lastSeenLocation ?? petDoc.lastSeenLocation;
    petDoc.lastSeenAt = dto.lastSeenAt
      ? new Date(dto.lastSeenAt)
      : petDoc.lastSeenAt;

    petDoc.save();

    return petDoc;
  }

  async unmarkLost(petId: string, ownerId: string) {
    const petDoc = await this.petModel.findOne({ _id: petId, owner: ownerId });

    if (!petDoc) {
      throw new NotFoundException('Pet not found');
    }

    petDoc.lostSince = null;
    petDoc.lastSeenLocation = null;
    petDoc.lastSeenAt = null;

    petDoc.save();

    return petDoc;
  }

  async getLostPets() {
    const pets = await this.petModel
      .find({
        lostSince: { $ne: null },
        archivedAt: null,
      })
      .sort({ lostSince: -1 })
      .populate('owner', 'name city phoneNumber')
      .exec();

    return pets.map((pet) => {
      const owner = pet.owner as unknown as {
        name: string;
        city: string;
        phoneNumber: string;
      };

      return {
        name: pet.name,
        species: pet.species,
        photoId: pet.photoId,
        city: owner.city,
        lostSince: pet.lostSince,
        lastSeenLocation: pet.lastSeenLocation,
        lastSeenAt: pet.lastSeenAt,
        reward: pet.reward,
        owner: {
          name: owner.name,
          phoneNumber: owner.phoneNumber,
        },
      };
    });
  }

  async getPublicPet(code: string) {
    const petDoc = await this.findPetByPublicToken(code);

    await petDoc.populate('owner', 'name city phoneNumber');

    const owner = petDoc.owner as unknown as {
      name: string;
      city: string;
      phoneNumber: string;
    };

    return {
      name: petDoc.name,
      species: petDoc.species,
      breed: petDoc.breed,
      sex: petDoc.sex,
      color: petDoc.color,
      description: petDoc.description,
      reward: petDoc.reward,
      photoId: petDoc.photoId,
      lostSince: petDoc.lostSince,
      lastSeenLocation: petDoc.lastSeenLocation,
      lastSeenAt: petDoc.lastSeenAt,
      owner: {
        name: owner.name,
        city: owner.city,
        phoneNumber: owner.phoneNumber,
      },
    };
  }

  async findPetByPublicToken(publicToken: string) {
    const petDoc = await this.petModel
      .findOne({
        publicToken: publicToken,
        archivedAt: null,
      })
      .exec();

    if (!petDoc) {
      throw new NotFoundException();
    }

    return petDoc;
  }
}
