export type SessionData = {
    UserId: number,
    role: string,
    lastActivity: number,
    createdAt: number,
    etag?: string,
}

export type sessionId = string;
export type ttlSecond = number;