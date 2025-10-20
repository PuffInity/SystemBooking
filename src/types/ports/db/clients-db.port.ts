import {ClientsRow,ClientsUpdate,ClientsInsert,ClientsEntity} from "../../db/clients.types.js";
import {Page} from "./helper-db.port.js";

export interface ClientsReadRepository {
    getClientById (id: number): Promise<ClientsEntity>
    getAllClients(params?: {
        limit?: number;
        offset?: number;
    }): Promise<Page<ClientsEntity[]>>;
    getClientsByGuest (is_guest: boolean): Promise<ClientsEntity[]>
    getClientsByDate(date: Date): Promise<ClientsEntity[]>
}

export interface ClientsWriteRepository {
    createClient (data: ClientsInsert): Promise<{id: number}>
    updateClient (data: ClientsUpdate): Promise<{id: number}>
}

export interface ClientsTransactionalRepository {

}
