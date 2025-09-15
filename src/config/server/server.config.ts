import {ILogger} from "../../utils/logger/logger-interface.js";

export interface ConfigInterface {
    port: string | number;
    portType: 'pipe' | 'port';
    host: string;
    environment: string;
    gracefulShutdownTimeout: number;
}


export function confPort(logger?: ILogger) {
    const portENV = process.env.PORT || '3000'
    const isNamedPort = isNaN(Number(portENV)) || portENV.includes('/') || portENV.includes('\\')

    let port: string | number
    let portType: 'pipe' | 'port'

    if (isNamedPort) {
        port = portENV;
        portType = 'pipe';

    } else {
        port = parseInt(portENV, 10)
        portType = 'port'
        if (isNaN(port) || port < 1 || port > 65535) {
            if (logger) {
                logger.error(`Invalid port value: ${process.env.PORT}`)
            } else {
                console.error(`Invalid port value: ${process.env.PORT}`)
            }
            process.exit(1)
        }
    }
    return {
        port: port,
        portType: portType,
    }
}


export function createConfig(logger?: ILogger): ConfigInterface {
    const port = confPort(logger)
    return {
        port: port.port,
        portType: port.portType,
        host: process.env.HOST || '0.0.0.0',
        environment: process.env.NODE_ENV || 'development',
        gracefulShutdownTimeout: 1000 * 70,
    }
}


