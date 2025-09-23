import {pool} from "../../config/db.config.js";
import {dbConfig} from "../../validator/schemas/env/db.schema.js";
import {createAppLogger} from "../../utils/logger/logger.js";
import {PoolClient} from "pg";

export const dbLogger = createAppLogger({service: 'DataBase',appName: dbConfig.APP_NAME});

export function safeRelease(client: PoolClient, broken: boolean) {
    try {
        (client as unknown as PoolClient & { release(broken?: boolean): void }).release(broken)
    } catch (error) {
        dbLogger.warn('Failed to release client', {error: (error as Error).message, broken})
    }
}

async function applySessionDefaults(client: PoolClient) {
    await client.query(`
    SET TIME ZONE 'UTC';
    SET idle_in_transaction_session_timeout = '30000ms';
    SET lock_timeout = '5000ms';
    `)
}

async function applyWithRetry(client: PoolClient, retries = 1,delayMs = 150) {
    let lastErr: unknown = null;
    for(let attempt = 0; attempt <= retries;attempt ++) {
        try{
            await applySessionDefaults(client);
            return;
        }catch(error) {
            lastErr = error
            if(attempt === retries) break;
            await new Promise(r =>setTimeout(r, delayMs * (attempt + 1)))
        }
    }
    throw lastErr;
}


pool.on('connect',async (client) => {
    try {
        await applyWithRetry(client,1, 150)
    }catch(error) {
        dbLogger.error('Failed to apply session defaults after retry', {error: (error as Error).message})
        safeRelease(client,true)
    }
})

pool.on('error',(err) => {
    dbLogger.error('Unexpected idle client error', {error: err.message});
})