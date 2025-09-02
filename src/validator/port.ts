export type FieldErrors = Record<string, string[]>
export type FormErrors = string[]

export type ValidationFailure = {
    formErrors: FormErrors,
    fieldErrors: FieldErrors,
}

export type ValidationResult<T> =
    | {ok:true, data:T}
    | {ok:false, errors: ValidationFailure};


export class ValidationError extends Error {
    public readonly details: ValidationFailure

    constructor(message: string, details:ValidationFailure) {
        super(message);
        this.name = 'ValidationError';
        this.details = details

        Object.setPrototypeOf(this, new.target.prototype)
        Error.captureStackTrace?.(this,new.target)
    }
}


