import {z} from 'zod'

export const stripeEnvSchema = z.object({
    STRIPE_SECRET_KEY: z.string().min(10),
    STRIPE_WEBHOOK_SECRET: z.string().min(10).optional(),
    STRIPE_API_VERSION: z.string().nonempty(),

    STRIPE_TIMEOUT_MS: z.coerce.number().min(5000).max(20000).default(15000),
    STRIPE_MAX_NETWORK_RETRIES: z.coerce.number().min(1).max(5).default(2),
    STRIPE_ENABLE_TELEMETRY: z.coerce.boolean().default(false),

    STRIPE_LOG_LEVEL: z.enum(['off','info','debug']).default('off')
})

export const stripeConfig = stripeEnvSchema.parse(process.env)