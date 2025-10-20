import {ServicesRow,ServicesEntity,ServicesInsert,ServicesUpdate} from "../../types/db/services.types.js";
import {toDate} from "./helpers.mapper.js";


export const mapRowToEntityServices = (row: ServicesRow):ServicesEntity => {
    return{
        id: row.id,
        name: row.name,
        description: row.description ?? null,
        durationMin: row.duration_min,
        price: row.price,
        currency: row.currency,
        isActive: row.is_active,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}


export const toInsertRowServices = (d: ServicesInsert) => {
    const out: Partial<ServicesRow> = {
        name: d.name,
        duration_min: d.durationMin,
        price: d.price,
        currency: d.currency,
        is_active: d.isActive,
    }
    if (d.description !== undefined) out.description = d.description ?? null
    return out satisfies Partial<ServicesRow>
}


export const toUpdateServices = (patch: ServicesUpdate) => {
    const out: Partial<ServicesRow> = {}
    if ('name' in patch && patch.name !== undefined) out.name = patch.name;
    if ('description' in patch && patch.description !== undefined) out.description = patch.description;
    if ('durationMin' in patch && patch.durationMin !== undefined) out.duration_min = patch.durationMin;
    if ('price' in patch && patch.price !== undefined) out.price = patch.price;
    if ('currency' in patch && patch.currency !== undefined) out.currency = patch.currency;
    if ('isActive' in patch && patch.isActive !== undefined) out.is_active = patch.isActive;
return out;
}
