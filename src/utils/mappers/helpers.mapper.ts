import {Email,PasswordHash} from "../../types/db/user.types.js";
import {TimeHHMMSS} from "../../types/db/workig-hours.types.js";

export const toEmail = (s: string): Email => s as Email

export const toPasswordHash = (s: string): PasswordHash => s as PasswordHash

export const toTimeHHMMSS = (s: string): TimeHHMMSS => s as TimeHHMMSS

export const toDateOrNull = (v: Date | string | null): Date | null => v == null ? null : (v instanceof Date ? v : new Date(v))

export const toDate = (v: Date | string): Date => (v instanceof Date ? v : new Date(v))

export const ifExistEmail = (email: string | null)  => {if (!email || email === '') { return null } else { return toEmail(email) } }
export const ifExistPhone = (phone: string | null) => {if (!phone || phone === '') { return null } else { return phone }}