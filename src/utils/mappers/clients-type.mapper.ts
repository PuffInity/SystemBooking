import {ClientsRow,ClientsEntity,ClientsInsert,ClientsUpdate} from "../../types/db/clients.types.js";
import {toDate, ifExistEmail, ifExistPhone} from "./helpers.mapper.js";

export const mapRowToEntityClient = (row: ClientsRow): ClientsEntity => {
    return{
        id: row.id,
        userId: row.user_id,
        fullName: row.full_name,
        email: ifExistEmail(row.email),
        phone: ifExistPhone(row.phone),
        isGuest: row.is_guest,
        notesInternal: row.notes_internal,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}

export const toInsertRowClient = (d:ClientsInsert) => {
    return {
        user_id: d.userId,
        full_name: d.fullName,
        email: ifExistEmail(d.email),
        phone: ifExistPhone(d.phone),
        is_guest: d.isGuest,
        notes_internal: d.notesInternal,
    } satisfies Partial<ClientsRow>
}


export const toUpdateClient = (patch: ClientsUpdate) => {
    const out: Partial<ClientsRow> = {}
    if ('fullName' in patch && patch.fullName !== undefined) out.full_name = patch.fullName;
    if ('email' in patch && patch.email !== undefined) out.email = ifExistEmail(patch.email);
    if ('phone' in patch && patch.phone !== undefined) out.phone = ifExistPhone(patch.phone);
    if ('isGuest' in patch && patch.isGuest !== undefined) out.is_guest = patch.isGuest;
    if ('notesInternal' in patch && patch.notesInternal !== undefined) out.notes_internal = patch.notesInternal
    return out
}