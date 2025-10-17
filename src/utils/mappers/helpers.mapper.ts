import {Email,PasswordHash} from "../../types/db/user.types.js";


export const toEmail = (s: string): Email => s as Email

export const toPasswordHash = (s: string): PasswordHash => s as PasswordHash

export const toDateOrNull = (v: Date | string | null): Date | null => v == null ? null : (v instanceof Date ? v : new Date(v))

export const toDate = (v: Date | string): Date => (v instanceof Date ? v : new Date(v))
