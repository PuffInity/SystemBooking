import {UserRow,UserEntity,UserUpdate,UserInsert} from "../../types/db/user.types.js";
import {toDate,toDateOrNull,toEmail,toPasswordHash} from "./helpers.mapper.js";

export function mapRowToEntityUser  (row:UserRow): UserEntity {
    if(!row.email) throw new Error('row.email is null but UserEntity.email is required')
    if(!row.password_hash) throw new Error('row.password_hash is null but UserEntity.passwordHash is required')

    return {
        id: row.id,
        email: toEmail(row.email),
        phone: row.phone,
        passwordHash: toPasswordHash(row.password_hash),
        role: row.role,
        isActive: row.is_active,
        emailVerified: toDateOrNull(row.email_verified_at),
        lastLogin: toDateOrNull(row.last_login_at),
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    }
}

export function toInsertRowUser (d: UserInsert) {
    const out: Partial<UserRow> = {
        email: d.email,
        phone: d.phone ?? null,
        password_hash: d.passwordHash,
        role: d.role,
    };
    if (d.isActive !== undefined) out.is_active = d.isActive;
    if (d.emailVerified !== undefined) out.email_verified_at = toDateOrNull(d.emailVerified) ?? null;
    if (d.lastLogin !== undefined) out.last_login_at = toDateOrNull(d.lastLogin) ?? null;
    return out satisfies Partial<UserRow>
}

export function toUpdateRowUser (patch: UserUpdate) {
    const out: Partial<UserRow> = {};

    if ('email' in patch) out.email = patch.email
    if ('phone' in patch) out.phone = patch.phone ?? null
    if ('passwordHash' in patch) out.password_hash = patch.passwordHash

    if ('role' in patch) out.role = patch.role
    if ('isActive' in patch) out.is_active = patch.isActive

    if ('emailVerified' in patch) out.email_verified_at = patch.emailVerified ?? null
    if ('lastLogin' in patch) out.last_login_at = patch.lastLogin ?? null

    return out
}

