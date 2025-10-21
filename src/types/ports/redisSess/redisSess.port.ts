import {SessionData} from "../../redisSess/data-redisSess.type.js";


export interface SessionReadRepository {
    getSession (sessionId: string): Promise<SessionData | null>
    hasSession (sessionId: string): Promise<boolean>

}
export interface SessionWriteRepository {
    createSession (sessionId: string, data: SessionData,ttlSeconds: number): Promise<void>
    updateSession (sessionId: string, data: SessionData): Promise<void>
    refreshSession(sessionId: string): Promise<void>
    deleteSession(sessionId: string): Promise<void>

}
export interface SessionTransactionalRepository {
    rotateSession(oldSessionId: string, newSessionId: string, ttlSeconds?: number): Promise<void>
}




