import {Server} from "http";
import {ILogger} from "../utils/logger/logger-interface";
import {ConfigInterface} from "../config/server/server.config";
import server from "../server";

export function startServer(
    server: Server,
    config: ConfigInterface,
    logger: ILogger
) {

    server.on('error', (error: NodeJS.ErrnoException) => {
        if (error.syscall !== 'listen') {
            logger.error('Server error', {error: error.message, stack: error.stack})
            throw error
        }

        const bind = config.portType === 'port' ? `port: ${config.port}` : `pipe:${config.port}`

        switch (error.code) {
            case 'EACCES':
                logger.error(`${bind} requires elevated privileges`)
                process.exit(1)
                break;
            case 'EADDRINUSE':
                logger.error(`${bind} is already in use`)
                process.exit(1);
                break;
            default:
                logger.error('Server listen error', {
                    code: error.code,
                    message: error.message
                });
                process.exit(1)
        }
    });


    server.on('listening', () => {
        const addr = server.address();
        const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr?.port}`


        logger.info(`Server listening on ${bind}`, {
            port: config.port,
            host: config.host,
            environment: config.environment,
            processId: process.pid,
            nodeVersion: process.version,
            timeouts: {
                request: server.requestTimeout,
                keepAlive: server.keepAliveTimeout,
                headers: server.headersTimeout,
                socket: server.timeout,
            }
        })
    });


    if (config.portType === 'pipe') {
        server.listen(config.port);
    } else {
        server.listen(config.port as number, config.host)
    }
}