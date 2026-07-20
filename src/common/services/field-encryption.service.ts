import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class FieldEncryptionService {
  private getKey(): Buffer {
    const secret =
      process.env.FIELD_ENCRYPTION_KEY || 'change-me-32-byte-key-material-123';
    return crypto.createHash('sha256').update(secret).digest();
  }

  encrypt(value?: string | null): string | null {
    if (!value) return null;
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', this.getKey(), iv);
    const encrypted = Buffer.concat([
      cipher.update(value, 'utf8'),
      cipher.final(),
    ]);
    return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
  }

  decrypt(value?: string | null): string | null {
    if (!value || !value.includes(':')) return value || null;
    const [ivHex, payloadHex] = value.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const encrypted = Buffer.from(payloadHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', this.getKey(), iv);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  mask(value?: string | null): string | null {
    if (!value) return null;
    if (value.length <= 4) return '*'.repeat(value.length);
    return `${'*'.repeat(Math.max(0, value.length - 4))}${value.slice(-4)}`;
  }
}
