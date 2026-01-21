import { ConfigService } from '@nestjs/config';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';

export const getThrottlerConfig = (configService: ConfigService) => {
  const redisEnabled = process.env.REDIS_ENABLED === 'true';
  const redisHost = process.env.REDIS_HOST ?? 'localhost';
  const redisPort = process.env.REDIS_PORT ?? '6379';
  const redisPassword = process.env.REDIS_PASSWORD;
  const redisDb = process.env.REDIS_DB ?? '0';

  if (!redisEnabled) {
    return {
      throttlers: [
        {
          name: 'short',
          ttl: configService.get<number>('THROTTLE_SHORT_TTL') || 1000,
          limit: configService.get<number>('THROTTLE_SHORT_LIMIT') || 3,
        },
        {
          name: 'medium',
          ttl: configService.get<number>('THROTTLE_MEDIUM_TTL') || 10000,
          limit: configService.get<number>('THROTTLE_MEDIUM_LIMIT') || 20,
        },
        {
          name: 'long',
          ttl: configService.get<number>('THROTTLE_LONG_TTL') || 60000,
          limit: configService.get<number>('THROTTLE_LONG_LIMIT') || 100,
        },
      ],
    };
  }

  let redisUri: string;
  if (redisPassword) {
    redisUri = `redis://:${encodeURIComponent(redisPassword)}@${redisHost}:${redisPort}/${redisDb}`;
  } else {
    redisUri = `redis://${redisHost}:${redisPort}/${redisDb}`;
  }

  const redisStorage = new ThrottlerStorageRedisService(redisUri);

  return {
    storage: redisStorage,
    throttlers: [
      {
        name: 'short',
        ttl: configService.get<number>('THROTTLE_SHORT_TTL') || 1000,
        limit: configService.get<number>('THROTTLE_SHORT_LIMIT') || 3,
      },
      {
        name: 'medium',
        ttl: configService.get<number>('THROTTLE_MEDIUM_TTL') || 10000,
        limit: configService.get<number>('THROTTLE_MEDIUM_LIMIT') || 20,
      },
      {
        name: 'long',
        ttl: configService.get<number>('THROTTLE_LONG_TTL') || 60000,
        limit: configService.get<number>('THROTTLE_LONG_LIMIT') || 100,
      },
    ],
  };
};
