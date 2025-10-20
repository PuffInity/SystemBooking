import {MasterProfileUpdate,MasterProfileEntity,MasterProfileInsert} from "../../db/master-profile.types.js";

export interface MasterReadRepository {
    getMaster(): Promise<MasterProfileEntity>
}

export interface MasterWriteRepository {
    createMaster(data: MasterProfileInsert): Promise<{id: number}>;
    editMaster(data: MasterProfileUpdate): Promise<{id: number}>
}

export interface MasterTransactionalRepository {
    deleteMaster(id: number): Promise<{id:number}>
}
