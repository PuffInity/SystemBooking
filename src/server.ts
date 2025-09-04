import http from 'http';
import app from './app'
import {createAppLogger} from './utils/logger/logger'
import {createConfig} from "./config/server/server.config";
import {applyTimeout} from "./config/server/timeouts.config";
import {ShutdownServer} from "./server/shutdown.server";
import {startServer} from "./server/start.server";
import {HealthMonitor} from "./server/health.server";
import {processHandlers} from "./server/process.server";
import {ConnectionsTracker} from "./server/connections.server";

const serverLogger = createAppLogger({service: 'server'});

const config = createConfig(serverLogger)

const server = http.createServer(app)

applyTimeout(server)

const connectionsTracker = new ConnectionsTracker(
    server,
    serverLogger
)

const healthMonitor = new HealthMonitor(
    config,
    serverLogger,
    connectionsTracker,
)

const gracefulShutdown = new ShutdownServer(
    server,
    serverLogger,
    config.gracefulShutdownTimeout,
    healthMonitor,
    connectionsTracker,
)

processHandlers(
    gracefulShutdown,
    serverLogger
)

startServer(
    server,
    config,
    serverLogger,
)

healthMonitor.start()
export default server;
