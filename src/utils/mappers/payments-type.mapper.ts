import {PaymentsRow,PaymentsEntity,PaymentsInsert,PaymentsUpdate} from "../../types/db/payments.types.js";
import {toDate,toDateOrNull} from "./helpers.mapper.js";


export const mapRowToEntityPayments = (row: PaymentsRow): PaymentsEntity => {
    return {
        id: row.id,
        bookingId: row.booking_id,
        provider: row.provider,
        providerTxnId: row.provider_txn_id,
        amount: row.amount,
        currency: row.currency,
        status: row.status,
        paidAt: toDateOrNull(row.paid_at),
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}

export const toInsertRowPayments = (d: PaymentsInsert) => {
    const out: Partial<PaymentsRow> = {
        booking_id: d.bookingId,
        provider: d.provider,
        provider_txn_id: d.providerTxnId,
        amount: d.amount,
        currency: d.currency,
        paid_at: toDateOrNull(d.paidAt)
    };

    if (d.status !== undefined) out.status = d.status;

    return out satisfies Partial<PaymentsRow>
}

export const toUpdatePayments = (patch: PaymentsUpdate) => {
    const out: Partial<PaymentsRow> = {}
    if ('providerTxnId' in patch && patch.providerTxnId !== undefined) out.provider_txn_id = patch.providerTxnId;
    if ('status' in patch && patch.status !== undefined) out.status = patch.status;
    if ('paidAt' in patch && patch.paidAt !== undefined) out.paid_at = toDate(patch.paidAt);
    return out satisfies Partial<PaymentsRow>
}