import morgan from 'morgan'
import {createLogger, format as wFormat, transports} from "winston";
import {ILogger,ILoggerFactory,LogContext,WinstonLogger,LogMeta,hasClose} from "./logger-interface.js";
import TransportStream from  'winston-transport'
import { format as lfFormat, type TransformableInfo } from "logform";
import DailyRotateFile from 'winston-daily-rotate-file'
import {RequestContext} from "../request-context.js";
import path from 'path'
import fs from 'fs'

const isProd = process.env.NODE_ENV === 'production';

const logsDir = path.resolve("logs")
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir,{ recursive : true})
}

    const SENSITIVE = [
        "authorization",
        "cookie",
        "cookies",
        "password",
        "pass",
        "token",
        "accessToken",
        "refreshToken",
    ];

const redact = lfFormat((info:TransformableInfo) => {
    const scrub = (obj: unknown): unknown => {
        if(!obj || typeof obj !== "object") return obj
        const o = obj as Record<string,unknown>
        for(const k of Object.keys(o)){
            const v  = o[k];
            if(v && typeof v === "object") o[k] = scrub(v);
            if(SENSITIVE.includes(k)) o[k] = "[REDACTED]"
        }
        return o;
    };
    scrub(info)
    return info;
})



const fileFormat = wFormat.combine(
    redact(),
    wFormat.timestamp(),
    wFormat.errors({stack:true}),
    wFormat.json(),
)


const consoleFormat = wFormat.combine(
    redact(),
    wFormat.colorize(),
    wFormat.timestamp({ format: "HH:mm:ss.SSS"}),
    wFormat.printf(({timestamp, level,message,stack, ...meta}): string  => {
        const extra = Object.keys(meta).length ? `${JSON.stringify(meta)}` : ""
        return stack
         ? `[${timestamp}] ${level}: ${message}\n${stack}${extra}`
         : `[${timestamp}] ${level}: ${message} ${extra}`
    })
);


const errorFIle = new DailyRotateFile({
    dirname: logsDir,
    filename: "error-%DATE%.log",
    datePattern:"YYYY-MM-DD",
    level:"error",
    zippedArchive:true,
    maxSize: "10m",
    maxFiles: "30d",
    format: fileFormat,
})

const combinedFile = new DailyRotateFile({
    dirname: logsDir,
    filename: "combined-%DATE%.log",
    datePattern: "YYYY-MM-DD",
    zippedArchive: true,
    maxSize: "20m",
    maxFiles: "14d",
    format: fileFormat,
})



export const logger = createLogger ({
    level: process.env.LOG_LEVEL || (isProd ? "info" : "debug"),
    defaultMeta: {
        service: process.env.SERVICE_NAME || "api",
        env: process.env.NODE_ENV || "development",
    },
    format: isProd ? fileFormat : consoleFormat,
transports: [
    ...(isProd ? [errorFIle, combinedFile] : []),
    new  transports.Console({format: consoleFormat}),
],
    exceptionHandlers: [
        new  transports.Console({ format: consoleFormat }),
        ...(isProd ? [new DailyRotateFile({
            dirname: logsDir,
            filename: "exceptions-%DATE%.log",
            datePattern: "YYYY-MM-DD",
            zippedArchive: true,
            maxSize: "10m",
            maxFiles: "30d",
            format: fileFormat,
        })]: [] ),
    ],
    rejectionHandlers : [
        new transports.Console({format:consoleFormat}),
        ...(isProd ? [ new DailyRotateFile({
            dirname: logsDir,
            filename: 'rejection-%DATE%.log',
            datePattern: 'YYYY-MM-DD',
            zippedArchive: true,
            maxSize: '10m',
            maxFiles: '30d',
            format: fileFormat
        })] : [])
    ]
});


class WinstonLoggerAdapter implements ILogger {
    constructor(
        private winston: WinstonLogger,
        private baseContext: LogContext = {}
    ) {}

    private withCtx(meta: Record<string, unknown> = {}) {
        const requestId = RequestContext.getRequestId()
        return requestId ? {requestId, ...meta} : {...meta}
    }

    info(message:string,meta: Record<string, unknown> = {}): void {
        this.winston.info(message,this.withCtx({...this.baseContext, ...meta}))
    };

    error(message:string, meta: Record<string, unknown> = {}): void {
        this.winston.error(message,this.withCtx({...this.baseContext, ...meta}))
    }

    warn(message: string,meta:Record<string, unknown> = {}): void {
        this.winston.warn(message,this.withCtx({...this.baseContext, ...meta}))
    }

    debug(message: string, meta: Record<string, unknown> = {}): void {
        this.winston.debug(message,this.withCtx({...this.baseContext, ...meta}))
    }

async flush(): Promise<void> {
    await new Promise<void>((resolve) => {
        setImmediate(() => resolve())
    })
}


async close(): Promise<void> {
this.winston.close();

    const transports: ReadonlyArray<TransportStream> = this.winston.transports;


    for(const t of transports) {

        try {
            t.end()
        }catch{}

        if(hasClose(t)) {
            try {

                t.close()
            }catch{
            }
        }
    }
    await new Promise<void>(resolve => setTimeout(resolve,25))
    }
}

export class AppLoggerFactory implements ILoggerFactory {
    constructor(private winstonLogger: WinstonLogger) {}
    createLogger(context: LogContext = {} ): ILogger {
        return new WinstonLoggerAdapter(this.winstonLogger, context)
    }
}

export const loggerFactory: ILoggerFactory = new AppLoggerFactory(logger)

export const createAppLogger = (context?: LogContext):ILogger => {
    return loggerFactory.createLogger(context)
}


morgan.token("req-id", (req) => (req.headers["x-request-id"] as string) || "-");
export const requestLogger = morgan(
    'req-id :remote-addr :method :url :status :res[content-length] - :response-time ms',
    {
        skip: (req) => req.url === "/health",
        stream: {write: (msg:string) => logger.info(msg.trim())},
    }
);





