import {Brand} from "./user.types.js";

export type TimeHHMMSS = Brand<string, 'HH:MM:SS'>
type Weekday = 1 | 2 | 3 | 4 | 5 | 6


export type WorkingHoursRow = {
    id: number,
    weekday: Weekday,
    start_time: string,
    end_time: string,
    is_active: boolean,
    created_at: Date,
    updated_at: Date,
}

export type WorkingHoursEntity = {
    id: number,
    weekday: Weekday,
    startTime: TimeHHMMSS,
    endTime: TimeHHMMSS,
    isActive: boolean,
    createdAt: Date,
    updatedAt: Date,
}

export type WorkingHoursInsert = {
    weekday: Weekday,
    startTime: TimeHHMMSS,
    endTime: TimeHHMMSS,
}


export type WorkingHoursUpdate = Partial<{
    weekday: Weekday,
    startTime: TimeHHMMSS,
    endTime: TimeHHMMSS,
    isActive: boolean,
}>