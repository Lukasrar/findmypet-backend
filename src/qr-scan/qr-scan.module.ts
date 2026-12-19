import { Module } from '@nestjs/common';
import { QrScanService } from './qr-scan.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { QrScan, QrScanMongooseSchema } from './schemas/QrScan.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: QrScan.name, schema: QrScanMongooseSchema },
    ]),
  ],
  controllers: [],
  providers: [QrScanService],
  exports: [QrScanService],
})
export class QrScanModule {}
