import {Email} from "./user.types.js";

export type ClientsRow = {
    id: number,
    user_id: number,
    full_name: string,
    email: string | null,
    phone: string | null,
    is_guest: boolean,
    notes_internal: string | null,
    created_at: Date,
    updated_at: Date,
}

export type ClientsEntity = {
    id: number,
    userId: number,
    fullName: string,
    email: Email | null,
    phone: string | null,
    isGuest: boolean,
    notesInternal: string | null,
    createdAt: Date,
    updatedAt: Date,
}


export type ClientsInsert = {
    userId: number,
    fullName: string,
    email: Email | null,
    phone: string | null,
    isGuest: boolean,
    notesInternal: string | null,
}

export type ClientsUpdate = Partial<{
    fullName: string,
    email: Email | null,
    phone: string | null,
    isGuest: boolean,
    notesInternal: string | null,
}>