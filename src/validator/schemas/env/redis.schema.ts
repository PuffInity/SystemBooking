import {z} from 'zod'

export const redisEnvSchema = z.object({
    REDIS_SESSION_HOST: z.string().min(1),
    REDIS_CACHE_HOST: z.string().min(1),
    REDIS_PASSWORD: z.string().optional(),

    REDIS_SESSION_PORT: z.coerce.number().min(1024).max(65535).int().positive(),
    REDIS_SESSION_DB: z.coerce.number().int().min(0).max(15),
    REDIS_SESSION_TTL: z.coerce.number().int().min(28000).max(259200).positive(),
    REDIS_SESSION_TOUCH: z.coerce.number().int().min(900).max(3600).positive(),

    REDIS_CACHE_PORT: z.coerce.number().min(1024).max(65535).int().positive(),
    REDIS_CACHE_DB: z.coerce.number().min(0).max(15),
    REDIS_CACHE_TTL: z.coerce.number().int().min(300).max(86400).positive(),
    REDIS_CACHE_MAX_SIZE: z.coerce.number().min(524228).max(10485760),
    REDIS_CACHE_COMPRESS: z.coerce.boolean()
})

export const redisConfig = redisEnvSchema.parse(process.env)