import {z} from 'zod'

export const mailEnvSchema = z.object({
    SMTP_HOST: z.string().min(1),
    SMTP_PORT: z.coerce.number().int().positive(),
    SMTP_SECURE: z.coerce.boolean().default(true),

    SMTP_USER: z.string().min(1),
    SMTP_PASSWORD: z.string().min(1),

    SMTP_POOL: z.coerce.boolean().default(true),
    SMTP_POOL_MAX_CONNECTIONS: z.coerce.number().int().min(1).max(50).default(5),
    SMTP_POOL_MAX_MESSAGES: z.coerce.number().int().min(1).default(100),
    SMTP_KEEP_ALIVE: z.coerce.boolean().default(true),

    SMTP_CONNECTION_TIMEOUT_MS: z.coerce.number().min(1000).max(10000),
    SMTP_GREETING_TIMEOUT_MS: z.coerce.number().min(1000).max(5000),
    SMTP_SOCKET_TIMEOUT_MS: z.coerce.number().min(5000).max(20000),

    SMTP_TLS_REJECT_UNAUTHORIZED: z.coerce.boolean().default(true),

    RATE_LIMIT: z.coerce.number().min(5).max(20),
    MAIL_FROM: z.string().min(5)
})

export const mailerConfig = mailEnvSchema.parse(process.env)