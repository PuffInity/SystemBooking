import type { RedisClientOptions } from "redis";
import { createAppLogger } from "../../utils/logger/logger.js";

export const redisLogger = createAppLogger({service: 'Redis'});

export type BaseConfig = {
    maxRetriesPerRequest?: number;
    keyPrefix: string;
    clientOptions: RedisClientOptions;
};

interface ParamsForBaseConfig {
    host: string;
    port: number;
    name:string;
    password?: string;
    database?: number;
    keyPrefix: string;
    maxRetriesPerRequest?: number;
}

export function makeBaseConfig(params: ParamsForBaseConfig): BaseConfig {
    const { host,port,name,password,
        database = 0,keyPrefix,
        maxRetriesPerRequest = 3
    } = params;

    return {
        maxRetriesPerRequest,
        keyPrefix,
        clientOptions: {
            socket: {
                host,
                port,
                connectTimeout: 10000,
                keepAlive: true,
                reconnectStrategy: (retries: number) => {
                    if (retries > 10) {
                        redisLogger.error(`[${name}] Exceeded maximum connection attempts`);
                        return new Error ('Exceeded maximum connection attempts');
                    }
                    const base = Math.min(retries * 50, 5000);
                    const jitter = Math.floor(Math.random() * 250);
                    const delay = base + jitter;
                    redisLogger.info(`[${name}] reconnecting in ${delay}ms (attempt #${retries})`);
                    return delay;
                },
            },
            password,
            database,
            name,
        },
    };
}