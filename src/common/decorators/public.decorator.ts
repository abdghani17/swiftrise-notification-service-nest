import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Decorator to mark a route as public (no authentication required).
 * Use this decorator on controller methods or classes that should be
 * accessible without a valid JWT token.
 *
 * @example
 * // On a single method
 * @Public()
 * @Get('ping')
 * ping() { ... }
 *
 * @example
 * // On an entire controller
 * @Public()
 * @Controller('utilities')
 * export class UtilityController { ... }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
