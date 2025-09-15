import {Request,Response,NextFunction} from "express";
import {ParamsDictionary,Query} from 'express-serve-static-core'
import {makeValidationFromHelder} from "../../validator/adapters/from-helper.js";
import {ZodType} from "../../validator/helper.js";
import {ValidationError} from "../../validator/port.js";

export interface ValidationOptions {
    continuedOrError?: boolean;
    messageError?: string;
    logContexts?: Record<string, unknown>
}

export interface TypedRequestBody<T> extends Request{
    body:T
}
export interface TypedRequestQuery<T> extends Request{
    query: T & Query
}
export interface TypedRequestParams<T> extends Request{
    params: T & ParamsDictionary
}

export function validateBody<TBody> (schema:ZodType<TBody>,options: ValidationOptions) {
    const validator = makeValidationFromHelder<TBody>(schema)
    const {
        continuedOrError = false,
        messageError = 'Validate body error',
        logContexts = {}
    } = options

    return (req: TypedRequestBody<TBody>,res:Response,next:NextFunction)=> {
        //console
        try{
            const parsed = validator.validateOrThrow(req.body)
            req.body = parsed;
            //console
            next()
        }catch (error) {
            if( error instanceof ValidationError){
                if(continuedOrError) {
                    //console
                    (req as TypedRequestBody<TBody> & {validationError: ValidationError}).validationError = error;
                    return next()
                }
                //console
                return next(new ValidationError(messageError,error.details))
            }
            //console
            next(error)
        }
    }
}

export function validateQuery<TQuery> (schema:ZodType<TQuery>, options: ValidationOptions) {
    const validator = makeValidationFromHelder(schema)
    const {
        continuedOrError = false,
        messageError = 'Validate query error',
        logContexts = {}
    } = options

    return (req: TypedRequestQuery<TQuery>,res:Response,next:NextFunction)=> {
        //console
        try {
            const validatedQuery = validator.validateOrThrow(req.query)
            req.query = validatedQuery as Query & TQuery
            //console
            next()

        }catch (error) {
            if(error instanceof ValidationError) {
                if(continuedOrError) {
                    //console
                    (req as TypedRequestQuery<TQuery> & {validationError: ValidationError}).validationError = error
                    return next()
                }
                //console
                return next(new ValidationError(messageError,error.details))
            }
            //console
            next(error)
        }
    }
}

export function validateParams<TParams> (schema: ZodType<TParams>, options: ValidationOptions) {
    const validator = makeValidationFromHelder(schema)
    const {
        continuedOrError = false,
        messageError = 'Validate params error',
        logContexts = {}
    } = options

    return (req: TypedRequestParams<TParams>, res:Response,next: NextFunction) => {
        //console
        try{
            const validatedParams = validator.validateOrThrow(req.params)
            req.params = validatedParams as ParamsDictionary & TParams
            //console
            next()
        } catch (error) {
            if(error instanceof ValidationError) {
                if( continuedOrError) {
                    //console
                    (req as TypedRequestParams<TParams> & {validationError: ValidationError}).validationError = error
                    return next()
                }
                //console
                return next(new ValidationError(messageError,error.details))
            }
            //console
            next(error)
        }
    }
}