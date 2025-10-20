import {SettingRow,SettingEntity,SettingInsert,SettingUpdate} from "../../types/db/setting.types.js";
import {toDate} from "./helpers.mapper.js";

export const mapRowToEntitySetting = (row:SettingRow): SettingEntity => {
    return {
        key: row.key,
        valueJson: row.value_json,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}


export const toInsertRowSetting = (d:SettingInsert) => {
    return {
        key: d.key,
        value_json: d.valueJson,
    } satisfies Partial<SettingRow>
}

export const toUpdateSetting = (patch: SettingUpdate) => {
    const out: Partial<SettingRow> = {};
    if ('key' in patch && patch.key !== undefined) out.key = patch.key;
    if ('valueJson' in patch && patch.valueJson !== undefined) out.value_json = patch.valueJson
    return out satisfies Partial<SettingRow>
}