import http from 'http';
import app from './app.js'
import {createAppLogger} from './utils/logger/logger.js'
import {createConfig} from "./config/server/server.config.js";
import {applyTimeout} from "./config/server/timeouts.config.js";
import {ShutdownServer} from "./server/shutdown.server.js";
import {startServer} from "./server/start.server.js";
import {HealthMonitor} from "./server/health.server.js";
import {processHandlers} from "./server/process.server.js";
import {ConnectionsTracker} from "./server/connections.server.js";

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
