import {EmailTemplateRow,EmailTemplateEntity,EmailTemplateInsert,EmailTemplateUpdate} from "../../types/db/email-templates.types.js";
import {toDate} from "./helpers.mapper.js";

export const mapRowToEntityEmailTemplate = (row: EmailTemplateRow): EmailTemplateEntity => {
    return {
        id: row.id,
        code: row.code,
        subject: row.subject,
        bodyMarkdown: row.body_markdown,
        isActive: row.is_active,
        updatedAt: toDate(row.updated_at),
    };
}


export const toInsertRowEmailTemplate = (d: EmailTemplateInsert) => {
    const out: Partial<EmailTemplateRow> = {
        code: d.code,
        subject: d.subject,
        body_markdown: d.bodyMarkdown,
    }
    if (d.isActive !== undefined) out.is_active = d.isActive;
    return out satisfies Partial<EmailTemplateRow>
}

export const toUpdateEmailTemplate = (patch: EmailTemplateUpdate) => {
    const out: Partial<EmailTemplateRow> = {}
    if ('subject' in patch && patch.subject !== undefined) out.subject = patch.subject;
    if ('bodyMarkdown' in patch && patch.bodyMarkdown !== undefined) out.body_markdown = patch.bodyMarkdown;
    if ('isActive' in patch && patch.isActive !== undefined) out.is_active = patch.isActive;
    return out satisfies Partial<EmailTemplateRow>
}