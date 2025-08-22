export type ValidationResult<T> =
    | {ok:true, data:T}
    | {ok:false, errors: {formErrors: string[], filesErrors: Record<string, string[]> }}