import {z} from 'zod'

export const pgEnvSchema = z.object({
    PG_HOST: z.string().min(1),
    PG_PORT: z.coerce.number().int().positive(),
    PG_DATABASE: z.string().min(1),
    PG_USER: z.string().min(1),
    PG_PASSWORD: z.string().optional(),

    PG_SSL: z.coerce.boolean().default(false),

    PG_POOL_MAX: z.coerce.number().int().positive().default(1),
    PG_POOL_MIN: z.coerce.number().int().default(0),
    PG_CONN_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
    PG_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),

    PG_STATEMENT_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
    PG_QUERY_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),

    APP_NAME: z.string().default('node-app')
})

export const bdConfig = pgEnvSchema.parse(process.env)