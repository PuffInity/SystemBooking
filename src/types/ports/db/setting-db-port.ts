import {SettingInsert,SettingEntity,SettingUpdate} from "../../db/setting.types.js";
import {PageInsert,PageUpdate,PageEntity} from "../../db/pages.types.js";

export interface SettingReadRepository {
    getSettingByKey(key: string): Promise<SettingEntity>
    getPageBySlug(slug: string): Promise<PageEntity>
}

export interface SettingWriteRepository {
    createNewSetting(data:SettingInsert): Promise<{id: number}>
    createNewPage(data: PageInsert): Promise<{id: number}>

    updatePage(data: PageUpdate): Promise<{id: number}>
    updateSetting(data: SettingUpdate): Promise<{id: number}>
}

export interface SettingTransactionalRepository {
    deleteSetting(id: number): Promise<{id: number}>
    deletePage(id: number): Promise<{id:number}>
}
