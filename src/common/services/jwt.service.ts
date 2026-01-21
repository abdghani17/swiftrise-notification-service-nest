import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { UserPayloadDto } from '../dto/user-payload.dto';

@Injectable()
export class JwtService {
  constructor(private readonly jwtService: NestJwtService) {}

  verifyToken(token: string): Promise<UserPayloadDto> {
    try {
      return this.jwtService.verify(token);
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'jwt expired') {
        throw new UnauthorizedException('ACCESS_TOKEN_EXPIRED');
      }
      throw new UnauthorizedException('ACCESS_TOKEN_INVALID');
    }
  }
}
