import {BookingStatusHistoryRow,BookingStatusHistoryEntity,BookingStatusHistoryInsert,BookingStatusHistoryUpdate} from "../../types/db/booking-status-history.types.js";
import {toDate} from "./helpers.mapper.js";

export const mapRowToEntityBookingHistory = (row: BookingStatusHistoryRow): BookingStatusHistoryEntity => {
    return {
        id: row.id,
        bookingId: row.booking_id,
        fromStatus: row.from_status,
        toStatus: row.to_status,
        changedAt: toDate(row.changed_at),
        changedByClientId: row.changed_by_client_id,
        changedByUserId: row.changed_by_user_id,
        comment: row.comment,
    };
}

export const toInsertRowBookingHistory = (d:BookingStatusHistoryInsert) => {
    return {
        booking_id: d.bookingId,
        from_status: d.fromStatus,
        to_status: d.toStatus,
        changed_by_user_id: d.changedByUserId,
        changed_by_client_id: d.changedByClientId,
        comment: d.comment,
    } satisfies Partial<BookingStatusHistoryRow>
}


export const toUpdateBookingHistory = (patch: BookingStatusHistoryUpdate) => {
    const out: Partial<BookingStatusHistoryRow> = {}
    if ('fromStatus' in patch && patch.fromStatus !== undefined) out.from_status = patch.fromStatus;
    if ('toStatus' in patch && patch.toStatus !== undefined) out.to_status = patch.toStatus;
    if ('changedAt' in patch && patch.changedAt !== undefined) out.changed_at = patch.changedAt;
    if ('changedByUserId' in patch && patch.changedByUserId !== undefined) out.changed_by_user_id = patch.changedByUserId;
    if ('changedByClientId' in patch && patch.changedByClientId !== undefined) out.changed_by_client_id = patch.changedByClientId;
    if ('comment' in patch && patch.comment !== undefined) out.comment = patch.comment;
    return out;
}