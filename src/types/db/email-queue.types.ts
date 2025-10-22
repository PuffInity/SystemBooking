import {CodeEmailTemplates} from "./email-templates.types.js";
import {Email} from "./user.types.js";
export type EmailStatus = 'scheduled' | 'sent' | 'failed' | 'cancelled'

export type EmailQueueRow = {
    id: number,
    to_email: string,
    template_code: CodeEmailTemplates,
    context_json: Record<string, unknown>,
    scheduled_at: Date | null,
    sent_at: Date | null,
    status: EmailStatus,
    error_message: string | null,
    booking_id: number,
    client_id: number,
    created_at: Date,
    updated_at: Date,
}


export type EmailQueueEntity = {
    id: number,
    toEmail: Email,
    templateCode: CodeEmailTemplates,
    contextJson: Record<string, unknown>,
    scheduledAt: Date | null,
    sentAt: Date | null,
    status: EmailStatus,
    errorMessage: string | null,
    bookingId: number,
    clientId: number,
    createdAt: Date,
    updatedAt: Date,
}



export type EmailQueueInsert = {
    toEmail: Email,
    templateCode?: CodeEmailTemplates,
    contextJson?: Record<string, unknown>,
    scheduledAt?: Date | null,
    sentAt?: Date | null,
    status?: EmailStatus,
    errorMessage?: string,
    clientId: number,
    bookingId: number,
}


export type EmailQueueUpdate = Partial<{
    templateCode: CodeEmailTemplates,
    scheduledAt: Date | null,
    errorMessage: string,
    toEmail:Email,
}>