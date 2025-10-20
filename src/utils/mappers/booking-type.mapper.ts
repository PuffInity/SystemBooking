import type {BookingRow, BookingEntity, BookingInsert, BookingUpdate} from "../../types/db/booking.types.js";
import {toDate} from "./helpers.mapper.js";


export const mapRowToEntityBooking = (row: BookingRow): BookingEntity => {
    return {
        id: row.id,
        clientId: row.client_id,
        serviceId: row.service_id,
        startsAt: toDate(row.starts_at),
        endsAt: toDate(row.ends_at),
        status: row.status,
        source: row.source,
        priceAtBooking: row.price_at_booking,
        currency: row.currency,
        paymentStatus: row.payment_status,
        notesClients: row.notes_clients,
        notesInternal: row.notes_internal,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}


export const toInsertRowBooking = (d: BookingInsert) => {
    const out: Partial<BookingRow> = {
        client_id: d.clientId,
        service_id: d.serviceId,
        starts_at: toDate(d.startsAt),
        ends_at: toDate(d.endsAt),
        price_at_booking: d.priceAtBooking,
        currency: d.currency,
    };
        if (d.status !== undefined) out.status = d.status;
        if (d.source !== undefined) out.source = d.source;
        if (d.paymentStatus !== undefined) out.payment_status = d.paymentStatus;
        if (d.notesClients !== undefined) out.notes_clients = d.notesClients ?? null;
        if (d.notesInternal !== undefined) out.notes_internal = d.notesInternal ?? null;

    return out satisfies Partial<BookingRow>
}


export const toUpdateBooking = (patch: BookingUpdate) => {
        const out: Partial<BookingRow> = {}
        if ('clientId' in patch && patch.clientId !== undefined) out.client_id = patch.clientId;
        if ('serviceId' in patch && patch.serviceId !== undefined) out.service_id = patch.serviceId;
        if ('startsAt' in patch && patch.startsAt !== undefined) out.starts_at = patch.startsAt;
        if ('endsAt' in patch && patch.endsAt !== undefined) out.ends_at = patch.endsAt;
        if ('status' in patch && patch.status !== undefined) out.status = patch.status;
        if ('priceAtBooking' in patch && patch.priceAtBooking !== undefined) out.price_at_booking = patch.priceAtBooking;
        if ('currency' in patch && patch.currency !== undefined) out.currency = patch.currency;
        if ('paymentStatus' in patch && patch.paymentStatus !== undefined) out.payment_status = patch.paymentStatus;
        if ('notesClients' in patch && patch.notesClients !== undefined) out.notes_clients = patch.notesClients;
        if ('notesInternal' in patch && patch.notesInternal !== undefined) out.notes_internal = patch.notesInternal;
         return out;
}