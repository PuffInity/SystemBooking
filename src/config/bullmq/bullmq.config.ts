import type {ConnectionOptions, QueueOptions,WorkerOptions,JobsOptions} from "bullmq";
import {queueConfig} from "../../validator/schemas/env/bullmq.schema.js";



export const QUEUE_NAMES = {
    EMAIL: "email-bullmq",
    NOTIFICATION: "notifications-bullmq",
    PAYMENTS: "payments-bullmq",
    CLEANUP: "cleanup-bullmq",
    REPORTS: "reports-bullmq",
} as const;


export type QueueName = typeof QUEUE_NAMES[keyof typeof QUEUE_NAMES];


export const QUEUE_PRIORITIES = {
    CRITICAL: 100,
    HIGH:75,
    NORMAL:50,
    LOW:25,
    BULK:1
}as const

export const QUEUE_DELAYS = {
    IMMEDIATE:0,
    SHORT: 5000,
    MEDIUM: 30000,
    LONG: 300000,
    DAILY: 86400000,
}as const;


    export const defaultJobOptions: JobsOptions = {
    attempts: queueConfig.QUEUE_DEFAULT_ATTEMPTS,
    backoff: {
        type: queueConfig.QUEUE_DEFAULT_BACKOFF_TYPE,
        delay: queueConfig.QUEUE_DEFAULT_BACKOFF_DELAY,
    },
    removeOnComplete: queueConfig.QUEUE_REMOVE_ON_COMPLETE,
    removeOnFail: queueConfig.QUEUE_REMOVE_ON_FAIL,
};

export const redisConnection: ConnectionOptions = {
    host: queueConfig.REDIS_QUEUE_HOST,
    port: queueConfig.REDIS_QUEUE_PORT,
    username: queueConfig.REDIS_QUEUE_USERNAME,
    password: queueConfig.REDIS_QUEUE_PASSWORD,
    db: queueConfig.REDIS_QUEUE_DB,

    connectTimeout: queueConfig.REDIS_QUEUE_CONNECT_TIMEOUT,
    lazyConnect: queueConfig.REDIS_QUEUE_LAZY_CONNECT,

    connectionName: queueConfig.REDIS_QUEUE_CONNECTION_NAME ?? "bullmq",

    enableOfflineQueue: false,

    tls: queueConfig.REDIS_QUEUE_TLS_ENABLED
        ? { rejectUnauthorized: queueConfig.REDIS_QUEUE_TLS_REJECT_UNAUTHORIZED }
        : undefined,

    retryStrategy: (times) => {
        const base = queueConfig.REDIS_QUEUE_RETRY_BASE_MS;
        const max = queueConfig.REDIS_QUEUE_RETRY_MAX_MS;
        const backoff = Math.min(Math.exp(times) * base, max);
        const jitter = Math.floor(Math.random() * Math.min(250, Math.max(1, Math.floor(backoff / 4))));
        const delay = backoff + jitter;

        if (queueConfig.REDIS_QUEUE_RETRY_MAX_ATTEMPTS > 0 && times > queueConfig.REDIS_QUEUE_RETRY_MAX_ATTEMPTS) {
            return null;
        }
        return delay;
    },

    reconnectOnError: (err) => {
        const msg = err?.message ?? "";
        return msg.includes("READONLY") || msg.includes("MOVED") || msg.includes("ASK");
    },
};

export const defaultQueueOptions: QueueOptions = {
    connection: redisConnection,
    defaultJobOptions,
};

export const defaultWorkerOptions: Omit<WorkerOptions, "connection"> = {
    concurrency: queueConfig.QUEUE_DEFAULT_CONCURRENCY,
    stalledInterval: queueConfig.QUEUE_STALLED_INTERVAL,
    maxStalledCount: queueConfig.QUEUE_MAX_STALLED_COUNT,
    useWorkerThreads: false,
};