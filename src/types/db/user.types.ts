export type Brand<T, B extends string> = T & {readonly __brand: B};
export type UserRole = 'admin' | 'master' | 'client';
export type Email = Brand<string, 'Email'>
export type PasswordHash = Brand<string, 'PasswordHash'>




export type UserRow = {
    id: number,
    email: string | null,
    phone: string | null,
    password_hash: string | null,
    role: UserRole,
    is_active: boolean,
    email_verified_at: Date | string | null,
    last_login_at: Date | string |null,
    created_at: Date | string,
    updated_at: Date | string,
}

export type UserEntity = {
    id: number,
    email: Email,
    phone: string | null,
    passwordHash: PasswordHash,
    role: UserRole,
    isActive: boolean,
    emailVerified: Date | null,
    lastLogin: Date | null,
    createdAt: Date,
    updatedAt: Date,
}



export type UserInsert = {
    email: Email,
    phone?: string | null,
    passwordHash: PasswordHash,
    role: UserRole,
    isActive?: boolean,
    emailVerified?: Date | null,
    lastLogin?: Date | null,
};


export type UserUpdate = Partial<{
    email: Email,
    phone: string | null,
    passwordHash: PasswordHash,
    role: UserRole,
    isActive: boolean,
    emailVerified?: Date | null,
    lastLogin: Date | null,
}>


