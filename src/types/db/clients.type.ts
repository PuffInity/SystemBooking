import {Email} from "./user.types.js";

export type clientsRow = {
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

export type clientsEntity = {
    id: number,
    userId: number,
    fullName: string,
    email: Email,
    phone: string | null,
    isGuest: boolean,
    notesInternal: string | null,
    createdAt: Date,
    updatedAt: Date,
}


export type clientsInsert = {
    userId: number,
    fullName: string,
    email: Email,
    phone?: string | null,
    isGuest: boolean,
    notesInternal: string | null,
}

export type clientsUpdate = Partial<{
    fullName: string,
    email: Email,
    phone: string | null,
    isGuest: boolean,
    notesInternal: string | null,
}>