import { createKeyv } from '@keyv/redis';

export const getCacheConfig = () => {
  const redisEnabled = process.env.REDIS_ENABLED === 'true';
  const redisHost = process.env.REDIS_HOST ?? 'localhost';
  const redisPort = process.env.REDIS_PORT ?? '6379';
  const redisPassword = process.env.REDIS_PASSWORD;
  const redisDb = process.env.REDIS_DB ?? '0';
  const cacheTtl = process.env.CACHE_TTL
    ? Number(process.env.CACHE_TTL)
    : 3600000;

  if (!redisEnabled) {
    return {
      stores: [],
      ttl: cacheTtl,
    };
  }

  let redisUri: string;
  if (redisPassword) {
    redisUri = `redis://:${encodeURIComponent(redisPassword)}@${redisHost}:${redisPort}/${redisDb}`;
  } else {
    redisUri = `redis://${redisHost}:${redisPort}/${redisDb}`;
  }

  const store = createKeyv(redisUri, {
    throwOnConnectError: false,
  });

  return {
    stores: [store],
    ttl: cacheTtl,
  };
};
