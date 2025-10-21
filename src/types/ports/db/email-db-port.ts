import {EmailQueueUpdate,EmailQueueInsert,EmailQueueEntity,EmailStatus} from "../../db/email-queue.types.js";
import {EmailTemplateEntity,EmailTemplateInsert,EmailTemplateUpdate,CodeEmailTemplates} from "../../db/email-templates.types.js";
import {Email} from "../../db/user.types.js";
import {Page} from "./helper-db.port.js";


export interface EmailReadRepository {
    getEmailTemplateByCode(code: CodeEmailTemplates): Promise<EmailTemplateEntity>
    getEmailTemplateByStatus(status: boolean): Promise<EmailTemplateEntity>

    getEmailQueueById (id: number): Promise<EmailQueueEntity>
    getEmailQueueByEmail (params: {limit?: number,offset?: number,email: Email}): Promise<Page<EmailQueueEntity>>
    getEmailQueueByStatus (params: {limit?: number,offset?: number,status: EmailStatus}): Promise<EmailQueueEntity>
}

export interface EmailWriteRepository {
    createEmailQueue(data: EmailQueueInsert): Promise<{id: number}>
    updateEmailQueue(data: EmailQueueUpdate): Promise<{id: number}>

    createEmailTemplate(data: EmailTemplateInsert): Promise<{id: number}>
    updateEmailTemplate(data: EmailTemplateUpdate): Promise<{id: number}>

    markEmailTemplateFailed(id: number): Promise<{id: number}>
    cancelScheduledEmail(id: number): Promise<{id: number}>
}

export interface EmailTransactionalRepository {
    deleteEMailQueue(id: number): Promise<{id:number}>

    deleteEmailTemplate(id: number): Promise<{id: number}>
}
