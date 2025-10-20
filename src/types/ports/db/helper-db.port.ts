import {ErrorApp} from "../../../errors/errorApp.js";

export type Result<T> = | { ok: true, data: T } | { ok: false, error: ErrorApp }

export type Page<T> = {
    items: T[],
    total?: number,
    limit: number,
    offset: number,
}
