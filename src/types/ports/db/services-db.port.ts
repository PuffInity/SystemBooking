import {ServicesUpdate,ServicesRow,ServicesInsert,ServicesEntity} from "../../db/services.types.js";
import {Page} from "./helper-db.port.js";

export interface ServicesReadRepository {
    getServiceByName(name: string): Promise<ServicesEntity>
    getServiceByCategory(params: { category: string,offset?: number, limit?:number} ): Promise<Page<ServicesEntity>>
    getOnlyActiveService(params: { limit?: number, offset?:number } ): Promise<Page<ServicesEntity>>
    getServiceCount():Promise<number>
}

export interface ServicesWriteRepository {
    createService(data: ServicesInsert): Promise<{name: string,id:number}>
    updateService(data: ServicesUpdate): Promise<{name: string,id: number}>
    setServiceStatus(id:number, active: boolean): Promise<{status: boolean}>
}

export interface ServicesTransactionalRepository {
    deleteService (id: number): Promise<{name: string, id: number}>
}
