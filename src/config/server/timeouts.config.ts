import {Server} from 'http'

export const applyTimeout = (server: Server) => {
    server.keepAliveTimeout = 1000 * 65;

    server.headersTimeout = 1000 * 66;

    server.requestTimeout = 1000 * 30;

    server.timeout = 1000 * 60;
}