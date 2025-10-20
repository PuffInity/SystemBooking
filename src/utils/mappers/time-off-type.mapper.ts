import {TimeOffRow,TimeOffEntity,TimeOffInsert,TimeOffUpdate} from "../../types/db/time-off.types.js";
import {toDate} from "./helpers.mapper.js";

export const mapRowToEntityTimeOff = (row: TimeOffRow):TimeOffEntity => {
    return {
        id: row.id,
        startsAt: toDate(row.starts_at),
        endsAt: toDate(row.ends_at),
        reason: row.reason,
        note: row.note,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}

export const toInsertRowTimeOff = (d: TimeOffInsert) => {
    return {
        starts_at: d.startsAt,
        ends_at: d.endsAt,
        reason: d.reason ?? null,
        note: d.note ?? null,
    } satisfies  Partial<TimeOffRow>
}


export const toUpdateTimeOff = (patch: TimeOffUpdate) => {
    const out: Partial<TimeOffRow> = {}
    if ('startsAt' in patch && patch.startsAt !== undefined) out.starts_at = patch.startsAt;
    if ('endsAt' in patch && patch.endsAt !== undefined) out.ends_at = patch.endsAt;
    if ('reason' in patch && patch.reason !== undefined) out.reason = patch.reason ?? null;
    if ('note' in patch && patch.note !== undefined) out.note = patch.note ?? null;
    return out;
}