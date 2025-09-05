import {Server} from 'http'

export const applyTimeout = (server: Server) => {
    server.headersTimeout = 1000 * 10;

    server.requestTimeout = 1000 * 30;
    server.keepAliveTimeout = 1000 * 60;

    server.timeout = 1000 * 65;
}