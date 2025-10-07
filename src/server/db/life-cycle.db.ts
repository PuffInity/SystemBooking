import {dbLogger} from "./pool.db.js";
import {pool, SHUTDOWN_TIMEOUT_MS} from "../../config/db.config.js";
import {safeRelease} from "./pool.db.js";

let poolClosed = false

export async function initDb(): Promise<void> {
    const client = await pool.connect();
    let broken = false;
    try {
        await client.query('SELECT 1');
        dbLogger.info('PostgreSQL connected');
    } catch (error) {
        broken = true;
        dbLogger.error('Failed to connect PostgreSQL', {error: (error as Error).message})
        throw error
    } finally {
        safeRelease(client, broken)
    }
}

export async function shutDownDb(): Promise<void> {
    if (poolClosed) {
        dbLogger.info('PostgreSQL pool already closed');
        return
    }
    try {
        const timeout = new Promise((_, rej) =>
            setTimeout(() => rej(new Error('pool.end() timeout')), SHUTDOWN_TIMEOUT_MS)
        );
        await Promise.race([pool.end(), timeout]);
        poolClosed = true;
        dbLogger.info('PostgreSQL pool closed')
    } catch (error) {
        dbLogger.error('Error during pool shutdown', {error: (error as Error).message});
    }
}