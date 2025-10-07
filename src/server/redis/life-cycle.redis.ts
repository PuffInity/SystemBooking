import {createClient} from "redis";
import {redisCacheConfig} from "../../config/redis/redis-cache.config.js";
import {redisSessionConfig} from "../../config/redis/redis-sess.config.js";
import {redisLogger} from "../../config/redis/redis-base.config.js";

type RedisClient = ReturnType<typeof createClient>

let sessionClient: RedisClient | null = null
let cacheClient: RedisClient | null = null

let started = false;

function attachLogs(client: RedisClient, name: string) {
    client.on('ready', () => {
        redisLogger.info(`[${name}] ready`)
    });
    client.on('error', (error: unknown) => {
        redisLogger.error(`[${name}] error ${error instanceof Error ? error.message : String(error)}`)
    });
    client.on('reconnecting', () => {
        redisLogger.warn(`[${name}] reconnecting...`)
    })
    client.on('end', () => {
        redisLogger.warn(`[${name}] connection ended`)
    })
}


async function quitWithTimeout(client: RedisClient, ms = 5000): Promise<void> {
    let timer: NodeJS.Timeout | null = null
    try {
        await Promise.race([
            client.quit(),
            new Promise<void>((_, reject) => {
                timer = setTimeout(() => reject(new Error(`quit() timeout after ${ms} ms`)), ms)
            })
        ])
    } finally {
        if (timer) clearTimeout(timer)
    }
}


export async function redisInit(): Promise<void> {
    if (started) return;
    const s = createClient(redisSessionConfig.clientOptions)
    const c = createClient(redisCacheConfig.clientOptions)

    attachLogs(s, 'redis-sessions')
    attachLogs(c, 'redis-cache')
    try {
        await s.connect()
        await s.ping();

        await c.connect();
        await c.ping();

        sessionClient = s
        cacheClient = c
        started = true

        redisLogger.info('[redis] both (cache and sessions) clients connected')
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        redisLogger.error(`[redis] init failed. Closing any opened clients...`, {message: msg});
        try {
            if (s.isOpen) await quitWithTimeout(s);
        } catch {
        }
        try {
            if (c.isOpen) await quitWithTimeout(c);
        } catch {
        }
        throw error;
    }
}


export async function redisShutdown(): Promise<void> {
    const close = async (cl: RedisClient | null, label: string) => {

        if (!cl) {
            redisLogger.warn(`[${label}] client is null, skipping`)
            return;
        }
        try {
            await quitWithTimeout(cl, 5000)
            redisLogger.info(`[${label}] quit() OK`);

        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : String(error);
            redisLogger.error(`[${label}] quit(). Falling back to disconnect()`, {message: message});

            try {
                await cl.disconnect();
                redisLogger.warn(`[${label}] disconnect() done`);
            } catch (err: unknown) {
                const mess = err instanceof Error ? err.message : String(err);
                redisLogger.error(`[${label}] disconnect() failed`, {message: mess});
            }
        }
    };

    const results = await Promise.allSettled([
        close(sessionClient, 'redis-sessions'),
        close(cacheClient, 'redis-cache'),
    ])

    const rejected = results.filter((r) => r.status === 'rejected');
    if (rejected.length > 0) {
        redisLogger.error(`[redis] shutdown encountered ${rejected.length} rejections`)
    }

    sessionClient = null;
    cacheClient = null;
    started = false;

    redisLogger.info('[redis] both clients closed');
}

