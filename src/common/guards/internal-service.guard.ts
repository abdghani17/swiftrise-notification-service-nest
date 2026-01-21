import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class InternalServiceGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    const internalKey = request.headers['x-internal-key'] as string;

    if (!internalKey) {
      throw new UnauthorizedException('Internal key is required');
    }

    const expectedKey = this.configService.get<string>('INTERNAL_SERVICE_KEY');

    if (!expectedKey) {
      throw new UnauthorizedException('Internal service key not configured');
    }

    if (internalKey !== expectedKey) {
      throw new UnauthorizedException('Invalid internal key');
    }

    return true;
  }
}
