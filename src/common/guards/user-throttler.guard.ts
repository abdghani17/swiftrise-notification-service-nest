import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerException } from '@nestjs/throttler';
import { Request } from 'express';

@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    await Promise.resolve();
    const req = context.switchToHttp().getRequest<Request>();

    if (
      req.path.startsWith('/api/v1/internal') ||
      req.path.startsWith('/api/v1/auth/me')
    ) {
      return true;
    }

    return false;
  }

  protected async getTracker(req: Request): Promise<string> {
    await Promise.resolve();
    const userPayload = req.userPayload;

    if (userPayload?.user?.id) {
      return `user-${userPayload.user.id}`;
    }

    return this.getIpAddress(req);
  }

  private getIpAddress(req: Request): string {
    const forwardedFor = req.headers['x-forwarded-for'];
    if (forwardedFor) {
      const ips = Array.isArray(forwardedFor)
        ? forwardedFor[0]
        : forwardedFor.split(',')[0];
      return ips.trim();
    }

    const realIp = req.headers['x-real-ip'];
    if (realIp) {
      return Array.isArray(realIp) ? realIp[0] : realIp;
    }

    return req.ip || req.socket?.remoteAddress || 'unknown';
  }

  protected throwThrottlingException(): Promise<void> {
    throw new ThrottlerException(`Too many requests. Please try again later.`);
  }
}
