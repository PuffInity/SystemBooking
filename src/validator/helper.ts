import type {ZodType,ZodError,z} from "zod";
import type {ValidationResult} from "./port.js";




function normalizeFlatten(e:ZodError):{formErrors: string[], fieldErrors: Record<string, string[]>} {
    // ⚠️ Deprecated: ZodError.flatten()
    const flat = e.flatten()
    // TODO: later replace with ZodError.format() everywhere
    const raw = flat.fieldErrors as Record<string, string[] | undefined>

    const filesErrors: Record<string, string[]> ={}
    for (const key of Object.keys(raw)) {
        filesErrors[key] = raw[key] ?? []
    }
return{formErrors:flat.formErrors, fieldErrors: filesErrors}
}

export function validate<T> (schema:ZodType<T>, data:unknown):ValidationResult<T> {
    const res = schema.safeParse(data)
    if(!res.success) {
        const norm = normalizeFlatten(res.error)
        return{ok:false, errors: norm}
    }
    return{ok:true, data:res.data}
}

export function assertValidate<T> (schema:ZodType<T>, data:unknown):T {
    return schema.parse(data)
}


export async function validateAsync<T> (schema:ZodType<T>,data:unknown):Promise<ValidationResult<T>> {
    const res = await schema.safeParseAsync(data)

    if(!res.success) {
        const norm = normalizeFlatten(res.error)
        return{ok:false, errors:norm}
    }
    return{ok:true, data:res.data}
}

export async function assertValidateAsync<T> (schema:ZodType<T>,data:unknown):Promise<T> {
    return schema.parseAsync(data)
}

export {z}
export {ZodType,ZodError}





