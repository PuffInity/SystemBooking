import {WorkingHoursEntity,WorkingHoursInsert,WorkingHoursUpdate} from "../../db/workig-hours.types.js";
import {TimeOffInsert,TimeOffEntity,TimeOffUpdate} from "../../db/time-off.types.js";
import {Page} from "./helper-db.port.js";

export interface TimeReadRepository {
    getWorkingHoursById(id:number):Promise<WorkingHoursEntity>
    getWorkingHours():Promise<WorkingHoursEntity>

    getTimeOff(): Promise<TimeOffEntity>
    getTimeOffById(id:number):Promise<TimeOffEntity>
}

export interface TimeWriteRepository {
    insertWorkingHours(data: WorkingHoursInsert): Promise<{start: string, end: string}>
    updateWorkingHours(data: WorkingHoursUpdate): Promise<{id: number}>
    setWorkingHoursActive(id: number, status: boolean): Promise<{id: number}>

    insertTimeOff(data: TimeOffInsert): Promise<{start: string,end:string}>
    updateTimeOff(data: TimeOffInsert): Promise<{id: number}>
}

export interface TimeTransactionalRepository {
    removeTimeOff(id: number): Promise<{id: number}>
    removeWorkingHours(id: number): Promise<{id:number}>
}
