import {ILogger} from "../utils/logger/logger-interface.js";
import {ConfigInterface} from "../config/server/server.config.js";
import {ConnectionsTracker} from "./connections.server.js";
import {clearInterval} from "node:timers";

export class HealthMonitor {
    private healthCheckInterval: NodeJS.Timeout | null = null

    constructor(
        private config: ConfigInterface,
        private logger: ILogger,
        private activeConnections: ConnectionsTracker,
    ) {
    }

    start(): void {
        if (this.config.environment !== 'test') {
            const interval = setInterval(() => {
                const memUsage = process.memoryUsage();
                const memUsed = Math.round(memUsage.heapUsed / 1024 / 1024);

                if (memUsed > 500) {
                    this.logger.warn('High memory usage detected', {
                        memoryUsedMB: memUsed,
                        memoryTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
                        activeConnections: this.activeConnections.getActiveCount(),
                    });
                }

                if (this.activeConnections.getActiveCount() > 1000) {
                    this.logger.warn('High connection count detected', {
                        activeConnections: this.activeConnections.getActiveCount()
                    });
                }

            }, 30000);

            interval.unref()
            this.healthCheckInterval = interval
        }
    }


    stop(): void {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
            this.logger.info('Health check interval cleared')
        }
    }
}


