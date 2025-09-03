import http from 'http';
import {Socket} from 'net';
import app from './app'
import {createAppLogger} from './utils/logger/logger'
import {clearInterval} from "node:timers";

let isShuttingDown = false


const serverLogger = createAppLogger({service: 'server'});


const CONFIG = {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    environment: process.env.NODE_ENV || 'development',
    gracefulShutdownTimeout: 10000,
};


if (isNaN(CONFIG.port) || CONFIG.port < 1 || CONFIG.port > 65535) {
    serverLogger.error('Invalid port value', {port: process.env.PORT})
    process.exit(1)
}


const server = http.createServer(app)


server.keepAliveTimeout = 1000 * 65;
server.headersTimeout = 1000 * 66;
server.requestTimeout = 1000 * 30;
server.timeout = 1000 * 60;


const activeConnections = new Set<Socket>()


server.on('connection', (socket) => {
    activeConnections.add(socket);

    socket.on('close', () => {
        activeConnections.delete(socket);
    });
});


server.on('request', (req: http.IncomingMessage, res: http.ServerResponse) => {
    if (isShuttingDown) {
        res.setHeader('Connection', 'close')
    }
})


let healthCheckInterval: NodeJS.Timeout | null = null;


server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.syscall !== 'listen') {
        serverLogger.error('Server error', {error: error.message, stack: error.stack})
        throw error
    }

    const bind = typeof CONFIG.port === 'string' ? `pipe ${CONFIG.port}` : `port ${CONFIG.port}`

    switch (error.code) {
        case 'EACCES':
            serverLogger.error(`${bind} requires elevated privileges`)
            process.exit(1)
            break;
        case 'EADDRINUSE':
            serverLogger.error(`${bind} is already in use`)
            process.exit(1);
            break;
        default:
            serverLogger.error('Server listen error', {
                code: error.code,
                message: error.message
            });
            process.exit(1)
    }
});


server.on('listening', () => {
    const addr = server.address();
    const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr?.port}`


    serverLogger.info(`Server listening on ${bind}`, {
        port: CONFIG.port,
        host: CONFIG.host,
        environment: CONFIG.environment,
        processId: process.pid,
        nodeVersion: process.version,
        timeouts: {
            request: server.requestTimeout,
            keepAlive: server.keepAliveTimeout,
            headers: server.headersTimeout,
            socket: server.timeout,
        }
    });
});


const shutdown = async (signal: string) => {
    if (isShuttingDown) {
        serverLogger.warn(`Shutdown already in progress, ignoring ${signal}`)
        return;
    }
    isShuttingDown = true
    serverLogger.info(`${signal} receiver. Starting graceful shutdown...`);

    if (healthCheckInterval) {
        clearInterval(healthCheckInterval);
        healthCheckInterval = null;
        serverLogger.info('Health check interval cleared')
    }


    server.close(async (err) => {
        if (err) {
            serverLogger.error('Error during server shutdown', {error: err.message});
            process.exit(1)
            return;
        }
        try {
            serverLogger.info('Closing external resources...');


            serverLogger.info('External resources closed')
        } catch (error) {
            serverLogger.error('Error closing external resources', {error});
        }
        serverLogger.info('Server shutdown complete')
        setTimeout(() => process.exit(0), 100)
    });

    const forceShutdownTimer = setTimeout(async () => {
        serverLogger.warn(`Force closing ${activeConnections.size} active connections`);


        for (const socket of activeConnections) {
            try {
                socket.destroy();
            } catch (error) {
                serverLogger.info('Error destroying socket', {error})
            }
        }
        serverLogger.error('Force shutdown after timeout')
        process.exit(1)
    }, CONFIG.gracefulShutdownTimeout)

    forceShutdownTimer.unref()
};


process.on('SIGTERM', () => shutdown('SIGTERM'));


process.on('SIGINT', () => shutdown('SIGINT'));


process.on('uncaughtException', (error) => {
    serverLogger.error('Uncaught Exception', {
        error: error.message,
        stack: error.stack,
    });
    shutdown('UNCAUGHT_EXCEPTION')
});


process.on('unhandledRejection', (reason, promise) => {
    serverLogger.error('Unhandled Rejection', {
        reason: String(reason),
        promise: String(promise)
    });
    shutdown('UNHANDLED_REJECTION')
});


server.listen(CONFIG.port, CONFIG.host);


if (CONFIG.environment !== 'test') {
    healthCheckInterval = setInterval(() => {
        const memUsage = process.memoryUsage();
        const memUsed = Math.round(memUsage.heapUsed / 1024 / 1024);

        if (memUsed > 500) {
            serverLogger.warn('High memory usage detected', {
                memoryUsedMB: memUsed,
                memoryTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
                activeConnections: activeConnections.size,
            });
        }

        if (activeConnections.size > 1000) {
            serverLogger.warn('High connection count detected', {
                activeConnections: activeConnections.size
            });
        }

    }, 30000);

    healthCheckInterval.unref();
}

export default server;
