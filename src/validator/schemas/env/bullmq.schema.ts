import { z } from 'zod';

export const queueEnvSchema = z.object({
    REDIS_QUEUE_HOST: z.string().default('localhost'),
    REDIS_QUEUE_PORT: z.coerce.number().int().positive().default(6379),
    REDIS_QUEUE_USERNAME: z.string().optional(),
    REDIS_QUEUE_PASSWORD: z.string().optional(),
    REDIS_QUEUE_DB: z.coerce.number().int().min(0).max(15).default(0),


    REDIS_QUEUE_TLS_ENABLED: z.coerce.boolean().default(false),
    REDIS_QUEUE_TLS_REJECT_UNAUTHORIZED: z.coerce.boolean().default(true),


    REDIS_QUEUE_CONNECT_TIMEOUT: z.coerce.number().int().min(1000).default(10_000),
    REDIS_QUEUE_LAZY_CONNECT: z.coerce.boolean().default(true),
    REDIS_QUEUE_CONNECTION_NAME: z.string().default('bullmq'),


    REDIS_QUEUE_RETRY_BASE_MS: z.coerce.number().int().min(50).max(5_000).default(200),
    REDIS_QUEUE_RETRY_MAX_MS: z.coerce.number().int().min(1_000).max(60_000).default(20_000),
    REDIS_QUEUE_RETRY_MAX_ATTEMPTS: z.coerce.number().int().min(0).max(1_000).default(0),


    QUEUE_DEFAULT_CONCURRENCY: z.coerce.number().int().min(1).max(100).default(5),
    QUEUE_DEFAULT_ATTEMPTS: z.coerce.number().int().min(0).max(10).default(3),
    QUEUE_DEFAULT_BACKOFF_TYPE: z.enum(['fixed', 'exponential']).default('exponential'),
    QUEUE_DEFAULT_BACKOFF_DELAY: z.coerce.number().int().min(100).default(2_000),


    QUEUE_REMOVE_ON_COMPLETE: z.union([z.coerce.number().int().min(0), z.boolean()]).default(true),
    QUEUE_REMOVE_ON_FAIL: z.union([z.coerce.number().int().min(0), z.boolean()]).default(50),


    QUEUE_JOB_TIMEOUT_MS: z.coerce.number().int().min(0).max(1_800_000).default(0),


    QUEUE_STALLED_INTERVAL: z.coerce.number().int().min(1_000).default(30_000),
    QUEUE_MAX_STALLED_COUNT: z.coerce.number().int().min(1).default(1),


    QUEUE_APP_NAME: z.string().default('fortime-queues'),
    QUEUE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
});

export const queueConfig = queueEnvSchema.parse(process.env);