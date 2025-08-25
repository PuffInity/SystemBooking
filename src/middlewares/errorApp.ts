export type AppErrorOptions = {
    status: number;
    code?: string;
    details?: unknown;
    cause?: unknown;
}


export class ErrorApp extends Error {
    public readonly status: number;
    public readonly code?: string;
    public readonly details?: unknown;

    constructor(message: string, opts: AppErrorOptions) {
        super(message);


        Object.setPrototypeOf(this, new.target.prototype)
        this.name = new.target.name;
        this.status = opts.status ?? 500;
        this.code = opts.code
        this.details = opts.details;
        this.cause = opts.cause;


        Error.captureStackTrace?.(this, new.target)
    }

    static badRequest(message = 'Bad Request', opts: Omit<AppErrorOptions, "status"> = {}) {
        return new ErrorApp(message, {...opts, status: 400, code: opts.code ?? "BAD_REQUESTS"})
    };

    static unauthorized(message = 'Unauthorized', opts: Omit<AppErrorOptions, "status"> = {}) {
        return new ErrorApp(message, {...opts, status: 401, code: opts.code ?? "UNAUTHORIZED"})
    };

    static forbidden(message = 'Forbidden', opts: Omit<AppErrorOptions, "status"> = {}) {
        return new ErrorApp(message, {...opts, status: 403, code: opts.code ?? "FORBIDDEN"})
    };

    static notFound(message = 'NotFound', opts: Omit<AppErrorOptions, "status"> = {}) {
        return new ErrorApp(message, {...opts, status: 404, code: opts.code ?? "NOT_FOUND"})
    };

    static conflict(message = "Conflict", opts: Omit<AppErrorOptions, "status"> = {}) {
        return new ErrorApp(message, {...opts, status: 409, code: opts.code ?? "CONFLICT"})
    };

    static tooManyRequest(message = "Too Many Request", opts: Omit<AppErrorOptions, "status"> = {}) {
        return new ErrorApp(message, {...opts, status: 429, code: opts.code ?? "TOO_MANY_REQUEST"})
    }
}
