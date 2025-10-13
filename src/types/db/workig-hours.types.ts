import {Brand} from "./user.types.js";

type TimeHHMMSS = Brand<string, 'HH:MM:SS'>
type Weekday = 1 | 2 | 3 | 4 | 5 | 6


export type workingHoursRow = {
    id: number,
    weekday: number,
    start_time: string,
    end_time: string,
    is_active: boolean,
    created_at: Date,
    updated_at: Date,
}

export type workingHoursEntity = {
    id: number,
    weekday: Weekday,
    startTime: TimeHHMMSS,
    endTime: TimeHHMMSS,
    isActive: boolean,
    createdAt: Date,
    updatedAt: Date,
}

export type workingHoursInsert = {
    weekday: Weekday,
    startTime: TimeHHMMSS,
    endTime: TimeHHMMSS,
}


export type workingHoursUpdate = Partial<{
    weekday: Weekday,
    startTime: TimeHHMMSS,
    endTime: TimeHHMMSS,
    isActive: boolean,
}>