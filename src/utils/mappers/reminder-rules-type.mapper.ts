import {ReminderRulesRow,ReminderRulesEntity,ReminderRulesInsert,ReminderRulesUpdate} from "../../types/db/reminder-rules.types.js";
import {toDate} from "./helpers.mapper.js";

export const mapRowToEntityReminderRules = (row: ReminderRulesRow): ReminderRulesEntity => {
    return {
        id: row.id,
        code: row.code,
        offsetMinutes: row.offset_minutes,
        templateCode: row.template_code,
        isEnabled: row.is_enabled,
        updatedAt: toDate(row.updated_at),
    };
}


export const toInsertRowReminderRules = (d: ReminderRulesInsert) => {
    const out: Partial<ReminderRulesRow> = {
        code: d.code,
        offset_minutes: d.offsetMinutes,
        template_code: d.templateCode,
    };
    if(d.isEnabled !== undefined) out.is_enabled = d.isEnabled;
    return out satisfies Partial<ReminderRulesRow>
}

export const toUpdateReminderRules = (patch: ReminderRulesUpdate) => {
    const out: Partial<ReminderRulesRow> = {}
    if ('isEnabled' in patch && patch.isEnabled !== undefined) out.is_enabled = patch.isEnabled;
    return out satisfies Partial<ReminderRulesRow>
}