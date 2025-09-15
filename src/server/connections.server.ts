import {Server} from 'http';
import {Socket} from 'net';
import {ILogger} from "../utils/logger/logger-interface.js";

export class ConnectionsTracker {
    private activeConnections = new Set<Socket>();

    constructor(
        private server: Server,
        private logger: ILogger,
    ) {
        this.setupTracking()
    }

    private setupTracking(): void {
        this.server.on('connection', (socket: Socket) => {
            this.activeConnections.add(socket);

            this.logger.debug('New connection established', {
                activeCount: this.activeConnections.size,
                remoteAddress: socket.remoteAddress,
            });

            socket.on('close', () => {
                this.activeConnections.delete(socket);

                this.logger.debug('Connection closed', {
                    activeCount: this.activeConnections.size
                });
            });
        });
    }

    public getActiveCount(): number {
        return this.activeConnections.size;
    }

    /*
    public getConnectionsInfo() {
        return {
            active: this.activeConnections.size,
            connections:Array.from(this.activeConnections).map(socket => ({
                remoteAddress: socket.remoteAddress,
                remotePort: socket.remotePort,
                bytesRead: socket.bytesRead,
                bytesWritten: socket.bytesWritten
            }))
        };
    }
    */

    public forceCloseAll() {
        const connectionsCount = this.activeConnections.size

        if (connectionsCount === 0) {
            this.logger.info('No active connections to close');
            return;
        }

        this.logger.info(`Force closing ${connectionsCount} active connections`);

        for (const socket of this.activeConnections) {
            try {
                socket.destroy()
            } catch (error) {
                this.logger.warn('Error destroying socket', {error})
            }
        }
        this.activeConnections.clear()
        this.logger.info('All connections forcefully closed');
    }


}