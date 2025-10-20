import {EmailQueueRow,EmailQueueUpdate,EmailQueueInsert,EmailQueueEntity} from "../../types/db/email-queue.types.js";
import {toDate, toDateOrNull,toEmail} from "./helpers.mapper.js";

export const mapRowToEntityEmailQueue = (row: EmailQueueRow):EmailQueueEntity => {
    return {
        id:row.id,
        toEmail: toEmail(row.to_email),
        templateCode: row.template_code,
        contextJson: row.context_json,
        scheduledAt: toDateOrNull(row.scheduled_at),
        sentAt:toDateOrNull(row.sent_at),
        status: row.status,
        errorMessage: row.error_message,
        bookingId: row.booking_id,
        clientId: row.client_id,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}


export const toInsertRowEmailQueue = (d: EmailQueueInsert) => {
    const out: Partial<EmailQueueRow> = {
        to_email: d.toEmail,
        client_id: d.clientId,
        booking_id: d.bookingId,
    };
    if (d.templateCode !== undefined) out.template_code = d.templateCode;
    if (d.contextJson !== undefined) out.context_json = d.contextJson;
    if (d.scheduledAt !== undefined) out.scheduled_at = toDateOrNull(d.scheduledAt);
    if (d.sentAt !== undefined) out.sent_at = toDateOrNull(d.sentAt) ?? null;
    if (d.status !== undefined) out.status = d.status;
    if (d.errorMessage !== undefined) out.error_message = d.errorMessage;
    return out satisfies Partial<EmailQueueRow>
}

export const toUpdateEmailQueue = (patch: EmailQueueUpdate) => {
    const out: Partial<EmailQueueRow> = {};
    if ('templateCode' in patch && patch.templateCode !== undefined) out.template_code = patch.templateCode;
    if ('scheduledAt' in patch && patch.scheduledAt !== undefined) out.scheduled_at = toDate(patch.scheduledAt);
    if ('errorMessage' in patch && patch.errorMessage !== undefined) out.error_message = patch.errorMessage;
    if ('toEmail' in patch && patch.toEmail !== undefined) out.to_email = patch.toEmail;
    return out satisfies Partial<EmailQueueRow>
}