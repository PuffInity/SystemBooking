import {Status} from "./booking.types.js";

export type BookingStatusHistoryRow = {
    id: number,
    booking_id: number,
    from_status: Status | null,
    to_status: Status,
    changed_at: Date,
    changed_by_user_id: number | null,
    changed_by_client_id: number | null,
    comment: string | null,
}

export type BookingStatusHistoryEntity = {
    id: number,
    bookingId: number,
    fromStatus: Status,
    toStatus: Status,
    changedAt: Date,
    changedByUserId: number | null,
    changedByClientId: number | null,
    comment: string | null,
}

export type BookingStatusHistoryInsert = {
    bookingId: number,
    fromStatus: Status,
    toStatus: Status,
    changedByUserId: number | null,
    changedByClientId: number | null,
    comment: string | null,
}

export type BookingStatusHistoryUpdate = Partial<{
    bookingId: number,
    fromStatus: Status,
    toStatus: Status,
    changedAt: Date,
    changedByUserId: number | null,
    changedByClientId: number | null,
    comment: string | null,
}>