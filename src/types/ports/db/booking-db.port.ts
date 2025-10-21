import {BookingUpdate,BookingInsert,BookingEntity,Status,PaymentsStatus} from "../../db/booking.types.js";
import {Page} from "./helper-db.port.js";


export interface BookingReadRepository {
    getAllBooking(params: {limit?: number, offset?: number, serviceId?: number,clientId?: number,status?: Status, paymentStatus?:PaymentsStatus}): Promise<Page<BookingEntity>>
    getBookingById(id: number): Promise<BookingEntity>
    getOnlyTimeForBooking(id: number): Promise<{StartTime: Date,EndTime: Date}>
}

export interface BookingWriteRepository {
    createBooking(data: BookingInsert): Promise<{id: number}>
    updateBooking(data: BookingUpdate): Promise<{id: number}>
    editStatus(id: number, status:Status): Promise<{status: string,id: number}>
    editPaymentStatus(id:number, status:PaymentsStatus): Promise<{PaymentStatus: string,id:number}>
}

export interface BookingTransactionalRepository {
    removeBooking(id: number): Promise<{id: number}>
}
