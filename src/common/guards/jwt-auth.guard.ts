import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends PassportAuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      this.logger.warn(
        `Authentication failed: ${info?.message || err?.message}`,
      );
      throw (
        err || new UnauthorizedException('Invalid token or not authenticated')
      );
    }
    return user;
  }
}
