import {ShutdownServer} from "./shutdown.server.js";
import {ILogger} from "../utils/logger/logger-interface.js";


export function processHandlers(gracefulShutdown: ShutdownServer, logger: ILogger): void {

    process.once('SIGTERM', async () => {
        try {
            await gracefulShutdown.shutdown('SIGTERM')
        } catch (error) {
            logger.error('Shutdown failed (SIGTERM)', {error: String(error)})
            process.exit(1)
        }
    })


    process.once('SIGINT', async () => {
        try {
            await gracefulShutdown.shutdown('SIGINT')
        } catch (error) {
            logger.error('Shutdown failed (SIGINT)', {error: String(error)});
            process.exit(1)
        }
    });


    process.on('uncaughtException', (error) => {
        logger.error('Uncaught Exception', {
            error: error.message,
            stack: error.stack,
        });
        gracefulShutdown.shutdown('UNCAUGHT_EXCEPTION')
    });


    process.on('unhandledRejection', (reason, promise) => {
        logger.error('Unhandled Rejection', {
            reason: String(reason),
            promise: String(promise)
        });
        gracefulShutdown.shutdown('UNHANDLED_REJECTION')
    });
}