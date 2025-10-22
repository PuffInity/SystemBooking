import {Email} from "../../db/user.types.js";

export interface SendEmailQueue {
    sendMessage24Hours(to: Email, startBook: string, endBook: string): Promise<{jobId: string}>
    sendMessage2Hours(to:Email, startBook: string, endBook: string): Promise<{jobId: string}>
    sendMessageComplete(to:Email): Promise<{jobId: string}>
    sendMessageRegister(to:Email): Promise<{jobId: string}>
    sendMessageBooking(to:Email, startBook: string, endBook: string): Promise<{jobId: string}>
    sendMessageCansel(to:Email): Promise<{jobId: string}>
}