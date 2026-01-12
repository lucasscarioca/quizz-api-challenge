import IORedis from "ioredis";

const redisUrl = process.env.REDIS_URL ?? "redis://localhost:6379";

export const createRedisConnection = () =>
  new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
  });
