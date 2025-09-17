import {Request, Response, NextFunction} from "express";
import {ParamsDictionary, Query} from 'express-serve-static-core'
import {makeValidationFromHelder} from "../../validator/adapters/from-helper.js";
import {ZodType} from "../../validator/helper.js";
import {ValidationError, compactValidationDetails} from "../../validator/port.js";
import {createAppLogger} from "../../utils/logger/logger.js";

const isProd = process.env.NODE_ENV === 'production'
const validateLogger = createAppLogger({service: 'validate'})

export interface ValidationOptions {
    continuedOrError?: boolean;
    messageError?: string;
    logContexts?: Record<string, unknown>
}

export interface TypedRequestBody<T> extends Request {
    body: T
}

export interface TypedRequestQuery<T> extends Request {
    query: T & Query
}

export interface TypedRequestParams<T> extends Request {
    params: T & ParamsDictionary
}

export function validateBody<TBody>(schema: ZodType<TBody>, options: ValidationOptions) {
    const validator = makeValidationFromHelder<TBody>(schema)
    const {
        continuedOrError = false,
        messageError = 'Validate body error',
        logContexts = {}
    } = options

    return (req: TypedRequestBody<TBody>, res: Response, next: NextFunction) => {
        try {
            const parsed = validator.validateOrThrow(req.body)
            req.body = parsed;
            if (!isProd) {
                validateLogger.debug('Validation: OK (Body)', {
                    method: req.method,
                    originalUrl: req.originalUrl
                    // userId: req.session?.userId
                    // userRole: req.session?.role
                })
            }
            next()
        } catch (error) {
            if (error instanceof ValidationError) {
                const safeDetails = isProd ? compactValidationDetails(error.details) : error.details
                const meta = {
                    method: req.method,
                    message: messageError,
                    originalUrl: req.originalUrl,
                    details: safeDetails,
                    continuedOrError: continuedOrError,
                    requestId: req.get('X-Request-Id') ?? undefined
                    // userId: req.session?.userId
                    // userRole: req.session?.role
                }
                if (continuedOrError) {
                    validateLogger.warn('Validate body failed (continuedOrError)', meta);
                    (req as TypedRequestBody<TBody> & { validationError: ValidationError }).validationError = error;
                    return next()
                }
                validateLogger.warn('Validate body failed (terminated)', meta);
                return next(new ValidationError(messageError, error.details))
            }
            validateLogger.error('Unexpected error in validateBody', {
                error: error instanceof Error
                    ? {name: error.name, message: error.message, stack: error.stack}
                    : String(error),
                originalUrl: req.originalUrl,
                method: req.method,
                logContexts: logContexts,
                // userId: req.session?.userId
                // userRole: req.session?.role
            });
            next(error)
        }
    }
}

export function validateQuery<TQuery>(schema: ZodType<TQuery>, options: ValidationOptions) {
    const validator = makeValidationFromHelder<TQuery>(schema)
    const {
        continuedOrError = false,
        messageError = 'Validate query error',
        logContexts = {}
    } = options

    return (req: TypedRequestQuery<TQuery>, res: Response, next: NextFunction) => {

        try {
            const validatedQuery = validator.validateOrThrow(req.query)
            req.query = validatedQuery as Query & TQuery
            if (!isProd) {
                validateLogger.debug('Validation: OK (Query)', {
                    method: req.method,
                    originalUrl: req.originalUrl
                    // userId: req.session?.userId
                    // userRole: req.session?.role
                })
            }
            next()

        } catch (error) {
            if (error instanceof ValidationError) {
                const safeDetails = isProd ? compactValidationDetails(error.details) : error.details

                const meta = {
                    method: req.method,
                    message: messageError,
                    originalUrl: req.originalUrl,
                    details: safeDetails,
                    continuedOrError: continuedOrError,
                    requestId: req.get('X-Request-Id') ?? undefined,
                    //userId: req.session?.userId
                    //role: req.session?.role
                }
                if (continuedOrError) {
                    validateLogger.warn('Validate Query failed (continued)', meta);
                    (req as TypedRequestQuery<TQuery> & { validationError: ValidationError }).validationError = error
                    return next()
                }
                validateLogger.warn('Validate Query failed (terminated)', meta);
                return next(new ValidationError(messageError, error.details))
            }
            validateLogger.error('Unexpected error in validateQuery', {
                error: error instanceof Error
                    ? {name: error.name, message: error.message, stack: error.stack}
                    : String(error),
                originalUrl: req.originalUrl,
                method: req.method,
                logContexts: logContexts
                //userId: req.session?.userId
                //role: req.session?.role
            });
            next(error)
        }
    }
}

export function validateParams<TParams>(schema: ZodType<TParams>, options: ValidationOptions) {
    const validator = makeValidationFromHelder<TParams>(schema)
    const {
        continuedOrError = false,
        messageError = 'Validate params error',
        logContexts = {}
    } = options

    return (req: TypedRequestParams<TParams>, res: Response, next: NextFunction) => {
        try {
            const validatedParams = validator.validateOrThrow(req.params)
            req.params = validatedParams as ParamsDictionary & TParams
            if (!isProd) {
                validateLogger.debug('Validation: OK (Params)', {
                    method: req.method,
                    originalUrl: req.originalUrl
                    // userId: req.session?.userId
                    // userRole: req.session?.role
                })
            }
            next()
        } catch (error) {
            if (error instanceof ValidationError) {
                const safeDetails = isProd ? compactValidationDetails(error.details) : error.details

                const meta = {
                    method: req.method,
                    message: messageError,
                    originalUrl: req.originalUrl,
                    details: safeDetails,
                    continuedOrError: continuedOrError,
                    requestId: req.get('X-Request-Id') ?? undefined,
                    //userId: req.session?.userId
                    //role: req.session?.role
                }
                if (continuedOrError) {
                    validateLogger.warn('Validate Params failed (ContinuedOrError)', meta);
                    (req as TypedRequestParams<TParams> & { validationError: ValidationError }).validationError = error
                    return next()
                }
                validateLogger.warn('Validate Params failed (terminated)', meta);
                return next(new ValidationError(messageError, error.details))
            }
            validateLogger.error('Unexpected error in validateParams', {
                error: error instanceof Error
                    ? {name: error.name, message: error.message, stack: error.stack}
                    : String(error),
                originalUrl: req.originalUrl,
                method: req.method,
                logContexts: logContexts
                //userId: req.session?.userId
                //role: req.session?.role
            });
            next(error)
        }
    }
}