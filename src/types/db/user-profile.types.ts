export type UserProfileRow = {
    user_id: number,
    full_name: string,
    date_of_birth: Date | null,
    avatar_url: string | null,
    locale: string | null,
    public_handle: string | null,
    bio: string | null,
    timezone: string | null,
    created_at: Date,
    updated_at: Date,
};

export type UserProfileEntity = {
    userId: number,
    fullName: string,
    dateOfBirth: Date | null,
    avatarUrl: string | null,
    locale: string,
    publicHandle: string,
    bio: string | null,
    timezone: string,
    createdAt: Date,
    updatedAt: Date,
};

export type UserProfileInsert = {
    userId: number,
    fullName: string,
    dateOfBirth: Date | null,
    avatarUrl: string | null,
    locale: string,
    publicHandle: string,
    bio?: string | null,
    timezone: string,
};

export type UserProfileUpdate = Partial<{
    fullName: string,
    dateOfBirth: Date | null,
    avatarUrl: string | null,
    locale: string,
    publicHandle: string,
    bio:  string | null,
    timezone: string,
}>;