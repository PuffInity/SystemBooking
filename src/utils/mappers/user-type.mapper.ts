import {Email,PasswordHash,UserRow,UserEntity,UserUpdate,UserInsert} from "../../types/db/user.types.js";

const toEmail = (s: string): Email => s as Email
const toPasswordHash = (s: string): PasswordHash => s as PasswordHash
const toDateOrNull = (v: Date | string | null): Date | null => v == null ? null : (v instanceof Date ? v : new Date(v))
const toDate = (v: Date | string): Date => (v instanceof Date ? v : new Date(v))

export function mapRowToEntity  (row:UserRow): UserEntity {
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

export function toInsertRow (d: UserInsert) {
    return  {
        email: d.email,
        phone: d.phone ?? null,
        password_hash: d.passwordHash,
        role: d.role,
        is_active: d.isActive ?? true,
        email_verified_at: d.emailVerified ?? null,
        last_login_at: d.lastLogin ?? null
    } satisfies Partial<UserRow>
}

export function toUpdateRow(patch: UserUpdate) {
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

