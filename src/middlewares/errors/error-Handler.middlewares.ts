import type {ErrorRequestHandler} from 'express'
import createError from 'http-errors'
import {z, ZodError} from "zod";
import {ErrorApp} from "../../errors/errorApp.js";
import {StrictErrorHandler,ErrorResponse} from '../../errors/types.error.js'
import {createAppLogger} from "../../utils/logger/logger.js";

function isHttpError(err: unknown): err is createError.HttpError {
    return (
        typeof err === "object" &&
        err !== null &&
        "status" in err &&
        "message" in err
    );
}

const errorLogger = createAppLogger({service:'Error-Handler'})

function isJsonParseError(e: unknown): e is { type: 'entity.parse.failed'; message?: string } {
    return (
        typeof e === "object"
        && e !== null
        && "type" in e
        && (e as { type?: unknown }).type === "entity.parse.failed"
    );
}

function statusFromError(err: unknown): number {
    if (err instanceof ErrorApp) return err.status;
    if (createError.isHttpError(err)) return err.status ?? 500;
    if (err instanceof ZodError) return 400;
    if (isJsonParseError(err)) return 400;
    return 500
}

function shapeResponse(err: unknown): ErrorResponse {
    const base = {ok: false as const};

    if (err instanceof ErrorApp) {
        return {
            ...base,
            error: {
                type: "app",
                code: err.code ?? "APP_ERROR",
                message: err.message,
                details: err.details,
            },
        };
    }

    if (createError.isHttpError(err)) {
        return {
            ...base,
            error: {
                type: 'http',
                code: err.name,
                message: err.message,
            },
        };
    }

    if (err instanceof ZodError) {
        const {formErrors, fieldErrors} = z.flattenError(err);

        return {
            ...base,
            error: {
                type: 'validation',
                code: "BAD_REQUEST",
                message: "Validation failed",
                details: {formErrors, fieldErrors}
            },
        };
    }

    if (isJsonParseError(err)) {
        return {
            ...base,
            error: {
                type: 'parse',
                code: 'INVALID_JSON',
                message: "Invalid JSON payload"
            },
        };
    }
    return {
        ...base,
        error: {
            type: "internal",
            code: "INTERNAL_SERVER_ERROR",
            message: "Internal Server Error"
        }
    }
}

const strictErrorHandler: StrictErrorHandler = (err, req, res, _next) => {
    const status = statusFromError(err);
    const body = shapeResponse(err);

    const requestId = req.get('X-Request-Id') ?? undefined;
    if (requestId) {
        (body as { requestId?: string }).requestId = requestId;
    }

    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev && err instanceof Error && err.stack) {
        (body as { error: { stack?: string } }).error.stack = err.stack
    }

    if(status >= 500) {
        errorLogger.error('Unhandled server error', {
            error: err,
            status: status,
            path: req.url,
            method: req.method,})
    }else{
        errorLogger.warn('Client error', {
            error: err,
            status: status,
            path: req.url,
            method: req.method
        })
    }


    if (req.accepts('html')) {
        return res.status(status).render("error", {
            status,
            message: body.error.message,
            code: body.error.code,
            requestId: body.requestId,
        })
    }

    res.status(status).json(body)
}

export const errorHandler: ErrorRequestHandler = strictErrorHandler as unknown as ErrorRequestHandler