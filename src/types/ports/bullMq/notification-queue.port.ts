
export interface SendNotificationQueue {
    sendNotificationAfterPay(userId: number): Promise<{jobId: string}>
    sendNotificationAfterBook(userId: number): Promise<{jobId: string}>
    sendNotificationAfterCancelBook(userId: number): Promise<{jobId: string}>
    sendNotificationAfterRegister(userId: number): Promise<{jobId: string}>
    sendNotificationAfterAvatar(userId: number): Promise<{jobId: string}>
    sendNotificationAfterChangePassword(userId: number): Promise<{jobId:string}>
    sendNotificationAfterChangeName(userId: number): Promise<{jobId:string}>
    sendNotificationAfterChangeBirthday(userId: number): Promise<{jobId:string}>
    sendNotificationAfterEmail(userId: number): Promise<{jobId:string}>
    sendNotificationAfterChangeNumber(userId: number): Promise<{jobId:string}>
}