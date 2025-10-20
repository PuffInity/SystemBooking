import {Currency} from "./services.types.js";

export type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
export type PaymentsStatus = 'unpaid' | 'pending' | 'paid' | 'widget'

export type BookingRow = {
    id: number,
    client_id: number,
    service_id: number,
    starts_at: Date,
    ends_at: Date,
    status: Status,
    source: string,
    price_at_booking: number,
    currency: Currency,
    payment_status: PaymentsStatus,
    notes_clients: string | null,
    notes_internal: string | null,
    created_at: Date,
    updated_at: Date,
}

export type BookingEntity = {
    id: number,
    clientId: number,
    serviceId: number,
    startsAt: Date,
    endsAt: Date,
    status: Status,
    source: string,
    priceAtBooking: number,
    currency: Currency,
    paymentStatus: PaymentsStatus,
    notesClients: string | null,
    notesInternal: string | null,
    createdAt: Date,
    updatedAt: Date,
}



export type BookingInsert = {
    clientId: number,
    serviceId: number,
    startsAt: Date,
    endsAt: Date,
    status?: Status,
    source?: string,
    priceAtBooking: number,
    currency: Currency,
    paymentStatus?: PaymentsStatus,
    notesClients?: string | null,
    notesInternal?: string | null,
}


export type BookingUpdate = Partial<{
    clientId: number,
    serviceId: number,
    startsAt: Date,
    endsAt: Date,
    status: Status,
    priceAtBooking: number,
    currency: Currency,
    paymentStatus: PaymentsStatus,
    notesClients: string | null,
    notesInternal: string | null,
}>

