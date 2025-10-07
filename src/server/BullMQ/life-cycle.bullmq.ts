import { Queue, Worker, QueueEvents, type Job, type Processor } from "bullmq";
import {
    QUEUE_NAMES,
    type QueueName,
    redisConnection,
    defaultQueueOptions,
    defaultWorkerOptions,
} from "../../config/bullmq/bullmq.config.js";
import { createAppLogger } from "../../utils/logger/logger.js";

const log = createAppLogger({ service: "BullMQ" });

let started = false;
const queues = new Map<QueueName, Queue>();
const workers = new Map<QueueName, Worker>();
const events = new Map<QueueName, QueueEvents>();

type GenericProcessor = Processor<unknown, unknown, string>;

function attachWorkerLogs(worker: Worker, name: QueueName): void {
    worker.on("completed", (job, result) => {
        const tookMs =
            job.finishedOn && job.processedOn ? job.finishedOn - job.processedOn : undefined;
        log.info(`[Worker:${name}] job ${job.id} completed`, {
            tookMs,
            hasReturn: typeof result !== "undefined",
        });
    });

    worker.on("failed", (job, err) => {
        log.error(`[Worker:${name}] job ${job?.id} failed`, {
            message: err?.message,
            stack: err?.stack,
            attemptsMade: job?.attemptsMade,
        });
    });

    worker.on("stalled", (jobId) => {
        log.warn(`[Worker:${name}] job ${jobId} stalled`);
    });

    worker.on("error", (err) => {
        log.error(`[Worker:${name}] error`, { message: err?.message, stack: err?.stack });
    });
}

function attachQueueEventsLogs(qe: QueueEvents, name: QueueName): void {
    qe.on("completed", ({ jobId }) => {
        log.debug(`[Events:${name}] job ${jobId} completed`);
    });
    qe.on("failed", ({ jobId, failedReason }) => {
        log.error(`[Events:${name}] job ${jobId} failed`, { failedReason });
    });
    qe.on("drained", () => {
        log.info(`[Events:${name}] drained`);
    });
    qe.on("error", (err) => {
        log.error(`[Events:${name}] error`, { message: err?.message, stack: err?.stack });
    });
}

export async function queueInit(opts?: {
    processors?: Partial<Record<QueueName, GenericProcessor>>;
}): Promise<void> {
    if (started) {
        log.warn("BullMQ already started — skipping second init");
        return;
    }

    const processors = opts?.processors ?? {};

    const allQueueNames = Object.values(QUEUE_NAMES) as QueueName[];

    for (const name of allQueueNames) {
        if (!queues.has(name)) {
            const q = new Queue(name, {
                ...defaultQueueOptions,
            });
            queues.set(name, q);
            log.info(`[Queue:${name}] created`);
        }

        if (!events.has(name)) {
            const qe = new QueueEvents(name, { connection: redisConnection });
            attachQueueEventsLogs(qe, name);
            events.set(name, qe);
            await qe.waitUntilReady().catch((e: unknown) => {
                const msg = e instanceof Error ? e.message : String(e);
                log.error(`[Events:${name}] waitUntilReady failed`, { message: msg });
            });
            log.info(`[Events:${name}] created`);
        }
    }

    for (const [name, processor] of Object.entries(processors) as Array<
        [QueueName, GenericProcessor]
    >) {
        if (!processor) continue;

        if (workers.has(name)) {
            log.warn(`[Worker:${name}] already exists — skipping`);
            continue;
        }

        const w = new Worker(name, processor, {
            connection: redisConnection,
            ...defaultWorkerOptions,
        });
        attachWorkerLogs(w, name);

        await w.waitUntilReady().catch((e: unknown) => {
            const msg = e instanceof Error ? e.message : String(e);
            log.error(`[Worker:${name}] waitUntilReady failed`, { message: msg });
        });

        workers.set(name, w);
        log.info(`[Worker:${name}] created`, { concurrency: w.opts.concurrency });
    }

    started = true;
    log.info("BullMQ init complete");
}

export async function queueShutdown(timeoutMs = 30_000): Promise<void> {
    if (!started) {
        log.warn("BullMQ is not started — shutdown skipped");
        return;
    }

    const withTimeout = async (label: string, closeFn: () => Promise<void>) => {
        const timeout = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`${label} close timeout after ${timeoutMs}ms`)), timeoutMs)
        );
        await Promise.race([closeFn(), timeout]).catch((e: unknown) => {
            const msg = e instanceof Error ? e.message : String(e);
            log.error(`[${label}] close failed`, { message: msg });
        });
    };

    log.info("BullMQ shutdown started");

    for (const [name, w] of workers) {
        await withTimeout(`Worker:${name}`, () => w.close());
        log.info(`[Worker:${name}] closed`);
    }

    for (const [name, qe] of events) {
        await withTimeout(`Events:${name}`, () => qe.close());
        log.info(`[Events:${name}] closed`);
    }

    for (const [name, q] of queues) {
        await withTimeout(`Queue:${name}`, () => q.close());
        log.info(`[Queue:${name}] closed`);
    }

    workers.clear();
    events.clear();
    queues.clear();
    started = false;

    log.info("BullMQ shutdown complete");
}
