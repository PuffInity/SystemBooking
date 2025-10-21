import {Currency} from "./services.types.js";

export type PaymentStatus = 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded'
export type Provider = 'stripe' | 'cash' | 'card_terminal' | 'bank_transfer'

export type PaymentsRow = {
    id: number,
    booking_id: number,
    provider: Provider,
    provider_txn_id: string | null,
    amount: number,
    currency: Currency,
    status: PaymentStatus,
    paid_at: Date | null,
    created_at: Date,
    updated_at: Date,
};


export type PaymentsEntity = {
    id: number,
    bookingId: number,
    provider: Provider,
    providerTxnId: string | null,
    amount: number,
    currency: Currency,
    status: PaymentStatus,
    paidAt: Date | null,
    createdAt: Date,
    updatedAt: Date,
};



export type PaymentsInsert = {
    bookingId: number,
    provider: Provider,
    providerTxnId: string | null,
    amount: number,
    currency: Currency,
    status?: PaymentStatus,
    paidAt: Date | null,
}


export type PaymentsUpdate = Partial<{
    providerTxnId: string | null,
    status: PaymentStatus,
    paidAt: Date,
}>