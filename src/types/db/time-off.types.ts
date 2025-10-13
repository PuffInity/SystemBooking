export type TimeOffRow = {
    id: number,
    starts_at: Date,
    ends_at: Date,
    reason: string | null,
    note: string | null,
    created_at: Date,
    updated_at: Date,
}

export type TimeOffEntity = {
    id: number,
    startsAt: Date,
    endsAt: Date,
    reason: string | null,
    note: string | null,
    createdAt: Date,
    updatedAt: Date,
}

export type TimeOffInsert = {
    startsAt: Date,
    endsAt: Date,
    reason?: string | null,
    note?: string | null,
}

export type TimeOffUpdate = Partial<{
    startsAt: Date,
    endsAt: Date,
    reason: string | null,
    note: string | null,
}>