import {CodeEmailTemplates} from "./email-templates.types.js";

export type ReminderCode = 'One-Month' | 'One-Week' | '24-Hours' | '6-Hours' | '2-Hours';


export type ReminderRulesRow = {
    id: number,
    code: ReminderCode,
    offset_minutes: number,
    template_code: CodeEmailTemplates,
    is_enabled: boolean,
    updated_at: Date,
};

export type ReminderRulesEntity = {
    id: number,
    code: ReminderCode,
    offsetMinutes: number,
    templateCode: CodeEmailTemplates,
    isEnabled: boolean,
    updatedAt: Date,
}


export type ReminderRulesInsert = {
    code: ReminderCode,
    offsetMinutes: number,
    templateCode: CodeEmailTemplates,
    isEnabled?: boolean,
}


export type ReminderRulesUpdated = Partial<{
    isEnabled?: boolean,
}>