import {Pool} from 'pg'
import {dbConfig} from "../validator/schemas/env/db.schema.js";


export const pool = new Pool({
    host: dbConfig.PG_HOST,
    port: dbConfig.PG_PORT,
    database: dbConfig.PG_DATABASE,
    user: dbConfig.PG_USER,
    password: dbConfig.PG_PASSWORD,

    ssl: undefined, // In production use: { ca: <CA certificate>, rejectUnauthorized: true }

    max: dbConfig.PG_POOL_MAX,
    idleTimeoutMillis: dbConfig.PG_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: dbConfig.PG_CONN_TIMEOUT_MS,

    statement_timeout: dbConfig.PG_STATEMENT_TIMEOUT_MS,
    query_timeout: dbConfig.PG_QUERY_TIMEOUT_MS,

    application_name: dbConfig.APP_NAME,

    keepAlive: true,
    keepAliveInitialDelayMillis: 30000,
    maxUses: 7500,
    maxLifetimeSeconds: 3600,
});

export const SHUTDOWN_TIMEOUT_MS = 10000