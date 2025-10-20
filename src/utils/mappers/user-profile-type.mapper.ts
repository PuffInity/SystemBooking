import {UserProfileRow,UserProfileEntity,UserProfileInsert,UserProfileUpdate} from "../../types/db/user-profile.types.js";
import {toDate,toDateOrNull} from "./helpers.mapper.js";

export const mapRowToEntityUserProfile = (row: UserProfileRow ): UserProfileEntity=> {
    return {
        userId: row.user_id,
        fullName: row.full_name,
        dateOfBirth: toDateOrNull(row.date_of_birth),
        avatarUrl: row.avatar_url,
        locale: row.locale ?? 'uk', // I’ll definitely change it later.
        publicHandle: row.public_handle ?? '', // I’ll definitely change it later.
        bio: row.bio ?? null,
        timezone: row.timezone ?? 'UTC', // I’ll definitely change it later.
        createdAt: toDate(row.created_at),
        updatedAt: toDate(row.updated_at),
    };
}

export const toInsertRowUserProfile = (d: UserProfileInsert) => {
    const out: Partial<UserProfileRow> = {
        user_id: d.userId,
        full_name: d.fullName,
        date_of_birth: d.dateOfBirth ?? null,
        avatar_url: d.avatarUrl ?? null,
        locale: d.locale,
        public_handle: d.publicHandle,
        timezone: d.timezone,
    };

    if (d.bio !== undefined) out.bio = d.bio ?? null

    return out satisfies Partial<UserProfileRow>
}




export const toUpdateUserProfile = (patch: UserProfileUpdate) => {
    const out: Partial<UserProfileRow> = {};
        if ('fullName' in patch) out.full_name = patch.fullName;
        if ('dateOfBirth' in patch) out.date_of_birth = patch.dateOfBirth ?? null;
        if ('avatarUrl' in patch) out.avatar_url = patch.avatarUrl ?? null;
        if ('locale' in patch) out.locale = patch.locale;
        if ('publicHandle' in patch) out.public_handle = patch.publicHandle;
        if ('bio' in patch) out.bio = patch.bio ?? null;
        if ('timezone' in patch) out.timezone = patch.timezone;
        return out;
}