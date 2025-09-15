import {clearTimeout} from "node:timers";
import {Server} from 'http'
import {ILogger} from "../utils/logger/logger-interface.js";
import {ConnectionsTracker} from "./connections.server.js";
import {HealthMonitor} from "./health.server.js";


export class ShutdownServer {
    private isShuttingDown = false
    private timer: NodeJS.Timeout | null = null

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
            console.warn(`Shutdown already in progress, ignoring ${signal}`)
            return;
        }
        this.isShuttingDown = true
        this.logger.info(`${signal} receiver. Starting graceful shutdown...`);

        try {
            this.healthCheckInterval.stop()
        } catch {
        }


        this.timer = setTimeout(() => {
            try {this.forceCloseAll.forceCloseAll()} catch {}
            this.logger.warn(`GracefulShutdown timeout of ${this.gracefulShutdownTimeout}ms reached, Forcing Exit...`)
            setImmediate(() => process.exit(1));
        }, this.gracefulShutdownTimeout)
        this.timer?.unref()
        this.server.close(async (err) => {
            if (this.timer) {
                clearTimeout(this.timer);
                this.timer = null
            }

            if (err) {
                this.logger.error('Error during server shutdown', {error: err.message});
                await new Promise<void>(r => setImmediate(r))
                process.exit(1)
                return;
            }
            try {
                this.logger.info('Closing external resources...');

                try {this.forceCloseAll.forceCloseAll()} catch {}

                await this.logger.flush?.()

                await this.logger.close?.()
                console.info('External resources closed')
            } catch (error) {
                console.error('Error closing external resources', {error});
            }
            console.info('Server shutdown complete')
            await new Promise<void>((r) => setImmediate(r))
            process.exit(0)
        });

    }
}


