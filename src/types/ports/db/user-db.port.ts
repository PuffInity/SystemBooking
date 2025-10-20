
import { Email, UserInsert, UserUpdate, UserEntity } from "../../db/user.types.js";
import { UserProfileInsert, UserProfileUpdate, UserProfileEntity } from "../../db/user-profile.types.js";
import { Page } from "./helper-db.port.js";


export interface UserReadRepository {
    getUserById(id: number): Promise<UserEntity>;

    getUserByEmail(email: Email): Promise<UserEntity>;

    getUserProfileByUserId(userId: number): Promise<UserProfileEntity>;

    getAllUsers(params?: {
        limit?: number;
        offset?: number;
    }): Promise<Page<UserEntity>>;

    searchUsersByName(params: {
        name: string;
        limit?: number;
        offset?: number;
    }): Promise<Page<UserEntity>>;

    getUsersCount(): Promise<number>;

    getUserWithProfileById(id: number): Promise<{ user: UserEntity; profile: UserProfileEntity | null }>;
}



export interface UserWriteRepository {
    createUser(data: UserInsert): Promise<{ id: number }>;
    updateUser(patch: UserUpdate): Promise<{ updated: number }>;
}



export interface UserProfileWriteRepository {
    createUserProfile(data: UserProfileInsert): Promise<{ id: number }>;
    updateUserProfile(patch: UserProfileUpdate): Promise<{ updated: number }>;
}



export interface UserDeleteRepository {
    deleteUserById(id: number): Promise<{ deleted: number }>;
    deleteUserProfileByUserId(userId: number): Promise<{ deleted: number }>;
}



export interface UserTransactionalRepository {
    createUserWithProfile(input: {
        user: UserInsert;
        profile: UserProfileInsert;
    }): Promise<{ userId: number; profileId: number }>;

    deleteUserWithProfile(userId: number): Promise<{ userDeleted: number; profileDeleted: number }>;
}