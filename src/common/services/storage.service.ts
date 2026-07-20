import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';

@Injectable()
export class StorageService {
  async saveBuffer(storageKey: string, buffer: Buffer): Promise<string> {
    const provider = String(
      process.env.FILE_STORAGE_PROVIDER || 'LOCAL',
    ).toUpperCase();
    if (provider === 'S3' || provider === 'GCS') {
      // Adapter hook for cloud storage providers.
      return `/uploads/${storageKey}`;
    }
    const absolutePath = join(process.cwd(), 'uploads', storageKey);
    const absoluteDir = absolutePath.substring(
      0,
      absolutePath.lastIndexOf('\\') > -1
        ? absolutePath.lastIndexOf('\\')
        : absolutePath.lastIndexOf('/'),
    );
    await fs.mkdir(absoluteDir, { recursive: true });
    await fs.writeFile(absolutePath, buffer);
    return `/uploads/${storageKey}`;
  }
}
