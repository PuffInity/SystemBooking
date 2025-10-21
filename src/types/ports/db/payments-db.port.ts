import {PaymentsEntity,PaymentsInsert,PaymentsUpdate,Provider,PaymentStatus} from "../../db/payments.types.js";
import {Currency} from "../../db/services.types.js";
import {Page} from "./helper-db.port.js";

export interface PaymentsReadRepository {
    getAllPayments (params: {limit?: number,offset?: number, currency?: Currency,provider: Provider,status: PaymentStatus}): Promise<Page<PaymentsEntity>>
    getPaymentsById (id: number): Promise<PaymentsEntity>
    getPaymentByBookingId(id:number): Promise<PaymentsEntity>
}

export interface PaymentsWriteRepository {
    editStatus (id: number ,status: PaymentStatus): Promise<{id: number, status: PaymentStatus}>
    updatePayments(data: PaymentsUpdate): Promise<{id: number}>

}

export interface PaymentsTransactionalRepository {
    createPayments (data: PaymentsInsert): Promise<{id: number}>
    deletePayments (id: number): Promise<{deletedId: number}>
}
