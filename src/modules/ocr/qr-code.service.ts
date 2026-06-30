import { Injectable } from '@nestjs/common';
import sharp from 'sharp';
import jsQR from 'jsqr';

@Injectable()
export class QrCodeService {
  async detectQr(imagePath: string) {
    const { data, info } = await sharp(imagePath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const qr = jsQR(
      new Uint8ClampedArray(data),
      info.width,
      info.height,
    );

    if (!qr) {
      return {
        found: false,
        decoded: false,
        data: null,
      };
    }

    return {
      found: true,
      decoded: true,
      data: qr.data,
      location: qr.location,
    };
  }
}