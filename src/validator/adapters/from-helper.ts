import type {ZodType} from "../helper.js";
import {
    validate,
    validateAsync,
    assertValidate,
    assertValidateAsync,
} from "../helper.js";
import type {ValidationResult,ValidationFailure} from "../port.js";
import {ValidationError} from "../port.js";


export function makeValidationFromHelder<T>(schema:ZodType<T>) {
    return {
        validate: (data:unknown):ValidationResult<T> => {
            return validate(schema,data)
    },

        validateAsync: async (data:unknown): Promise<ValidationResult<T>> => {
            return validateAsync(schema,data)
        },

        assertValidate: (data:unknown):T => {
            return assertValidate(schema,data)
        },

        assertValidateAsync: async (data:unknown):Promise<T> => {
            return assertValidateAsync(schema,data)
        },

        validateOrThrow: (data:unknown): T => {
            const result = validate(schema,data)
            if(!result.ok) {
                throw new ValidationError('Validation error',result.errors)
            }
            return result.data
    },

        validateOrThrowAsync: async (data:unknown): Promise<T> => {
            const result = await validateAsync(schema,data)
            if(!result.ok) {
                throw new ValidationError('Validation async error', result.errors)
            }
            return result.data
        }

    }
}

