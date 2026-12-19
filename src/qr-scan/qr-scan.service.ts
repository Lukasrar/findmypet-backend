import { Injectable, NotFoundException } from '@nestjs/common';
import { QrScan, QrScanDocument } from './schemas/QrScan.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

@Injectable()
export class QrScanService {
  constructor(
    @InjectModel(QrScan.name)
    private readonly qrScanModel: Model<QrScanDocument>,
  ) {}

  async registerScan(data: {
    petId: string;
    latitude?: number;
    longitude?: number;
  }) {
    if (!Types.ObjectId.isValid(data.petId)) {
      throw new NotFoundException('Pet not found');
    }

    return this.qrScanModel.create({
      pet: data.petId,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
    });
  }

  async getScans(petId: string) {
    if (!Types.ObjectId.isValid(petId)) {
      throw new NotFoundException();
    }

    return this.qrScanModel
      .find({ pet: petId })
      .sort({ createdAt: -1 })
      .limit(50);
  }
}
