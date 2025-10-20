
export type SettingRow = {
    key: string,
    value_json: Record<string, unknown>,
    created_at: Date,
    updated_at: Date,
};

export type SettingEntity = {
    key: string,
    valueJson: Record<string, unknown>,
    createdAt: Date,
    updatedAt: Date,
};


export type SettingInsert = {
    key: string,
    valueJson: Record<string,unknown>,
};

export type SettingUpdate = Partial<{
    key: string,
    valueJson: Record<string, unknown>,
}>;