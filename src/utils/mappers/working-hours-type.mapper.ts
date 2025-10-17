import {WorkingHoursRow,WorkingHoursEntity,WorkingHoursInsert,WorkingHoursUpdate} from "../../types/db/workig-hours.types.js";
import {toDate,toTimeHHMMSS} from "./helpers.mapper.js";

export const mapRowToEntityWorkingHours = (row: WorkingHoursRow):WorkingHoursEntity => {
    return {
        id: row.id,
        weekday: row.weekday,
        startTime: toTimeHHMMSS(row.start_time),
        endTime: toTimeHHMMSS(row.end_time),
        isActive: row.is_active,
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    }
}

export const toInsertRowWorkingHours = (d: WorkingHoursInsert) => {
    return {
        weekday: d.weekday,
        start_time: toTimeHHMMSS(d.startTime),
        end_time: toTimeHHMMSS(d.endTime),
    } satisfies Partial<WorkingHoursRow>
}


export const toUpdateWorkingHours = (patch: WorkingHoursUpdate) => {
  const out: Partial<WorkingHoursRow> = {}
  if('weekday' in patch && patch.weekday !== undefined) out.weekday = patch.weekday;
  if('startTime' in patch && patch.startTime !== undefined) out.start_time = patch.startTime;
  if('endTime' in patch && patch.endTime !== undefined) out.end_time = patch.endTime;
  if('isActive' in patch && patch.isActive !== undefined) out.is_active = patch.isActive;
return out;
}


