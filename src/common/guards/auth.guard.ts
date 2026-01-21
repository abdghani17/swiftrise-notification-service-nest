import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import { JwtService } from '../services/jwt.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * Authentication guard that validates JWT tokens.
 * This guard is executed AFTER routing is resolved, so it won't
 * affect routes that don't exist (they will return 404 first).
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private cls: ClsService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if the route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = request.cookies?.access_token as string;

    if (!token) {
      throw new UnauthorizedException('ACCESS_TOKEN_MISSING');
    }

    try {
      const payload = await this.jwtService.verifyToken(token);
      request.userPayload = payload;

      // Set user payload and request info to CLS context
      this.cls.set('userPayload', payload);
      this.cls.set(
        'ipAddress',
        request.ip || request.socket.remoteAddress || null,
      );
      this.cls.set('userAgent', request.headers['user-agent'] || null);

      return true;
    } catch (error) {
      throw new UnauthorizedException(
        error instanceof Error ? error.message : '',
      );
    }
  }
}
