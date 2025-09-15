import {Logger} from 'winston'
import TransportStream from  'winston-transport'

export interface ILogger {
    info(message:string,meta?: Record<string, unknown>): void;
    error(message:string,meta?: Record<string, unknown>): void;
    warn(message:string, meta?: Record<string, unknown>): void;
    debug(message:string,meta?: Record<string, unknown>): void;
    flush():Promise<void>
    close():Promise<void>
}
export interface ILoggerFactory {
    createLogger(context?: Record<string, unknown>): ILogger;
}

export interface LogContext {
    correlationId?: string;
    userId?:string;
    sessionId?:string;
    endPoint?: string;
    method?: string;
    service?: string;
    [key: string]: unknown;
}

export type WinstonLogger = Logger;

export interface LogMeta extends Record<string, unknown> {
    timestamp?: string,
    level?: string,
    service?: string,
    correlationId?:string,
    [key:string]:unknown
}

export type ClosableTransport = TransportStream & {close: () => void}

export function hasClose(t:TransportStream): t is ClosableTransport {
    return "close" in t && typeof (t as {close: unknown}).close === 'function'
}