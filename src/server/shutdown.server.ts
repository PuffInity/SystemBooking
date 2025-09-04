import {clearInterval} from "node:timers";
import {Server} from 'http'
import {ILogger} from "../utils/logger/logger-interface";
import {ConnectionsTracker} from "./connections.server";
import {HealthMonitor} from "./health.server";


export class ShutdownServer {
    private isShuttingDown = false

    constructor(
        private server: Server,
        private logger: ILogger,
        private gracefulShutdownTimeout: number,
        private healthCheckInterval: HealthMonitor,
        private forceCloseAll: ConnectionsTracker,
    ) {
        this.setupRequestHandler()
    }

    private setupRequestHandler() {
        this.server.on('request', (req, res) => {
            if (this.isShuttingDown) {
                res.setHeader('Connection', 'close');
            }
        });
    }

    async shutdown(signal: string) {
        if (this.isShuttingDown) {
            this.logger.warn(`Shutdown already in progress, ignoring ${signal}`)
            return;
        }
        this.isShuttingDown = true
        this.logger.info(`${signal} receiver. Starting graceful shutdown...`);

        this.healthCheckInterval.stop()


        this.server.close(async (err) => {
            if (err) {
                this.logger.error('Error during server shutdown', {error: err.message});
                process.exit(1)
                return;
            }
            try {
                this.logger.info('Closing external resources...');


                this.logger.info('External resources closed')
            } catch (error) {
                this.logger.error('Error closing external resources', {error});
            }
            this.logger.info('Server shutdown complete')
            setTimeout(() => process.exit(0), 100)
        });

        const forceShutdownTimer = setTimeout(async () => {
            this.forceCloseAll.forceCloseAll()
        }, this.gracefulShutdownTimeout)

        forceShutdownTimer.unref()
    }
}



