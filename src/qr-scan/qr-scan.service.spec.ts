import { Test, TestingModule } from '@nestjs/testing';
import { QrScanService } from './qr-scan.service.js';

describe('QrScanService', () => {
  let service: QrScanService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QrScanService],
    }).compile();

    service = module.get<QrScanService>(QrScanService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
