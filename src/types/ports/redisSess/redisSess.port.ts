import {SessionData,sessionId,ttlSecond} from "../../redisSess/data-redisSess.type.js";


export interface SessionReadRepository {
    getSession (sessionId: sessionId): Promise<SessionData | null>
    hasSession (sessionId: sessionId): Promise<boolean>

}
export interface SessionWriteRepository {
    createSession (sessionId: sessionId, data: SessionData,ttlSeconds: ttlSecond): Promise<void>
    updateSession (sessionId: sessionId, data: SessionData): Promise<void>
    refreshSession(sessionId: sessionId): Promise<void>
    deleteSession(sessionId: sessionId): Promise<void>

}
export interface SessionTransactionalRepository {
    rotateSession(oldSessionId: sessionId, newSessionId: sessionId, ttlSeconds?: ttlSecond): Promise<void>
}




