import {CacheKey,Namespace,ttlSeconds,CacheValue,ComputerFn,JsonValue} from "../../redisCache/redisCache.type.js";


export interface redisCacheWriteRepository {
    set(key: CacheKey,value:CacheValue, ttlSeconds?: ttlSeconds): Promise<void>
    setIfAbsent(key: CacheKey, value: CacheValue, ttlSeconds?: ttlSeconds): Promise<boolean>
    mset(entries: Array<[CacheKey,CacheValue]>): Promise<void>
    del(...keys: CacheKey[]): Promise<number>
    expire(key: CacheKey, ttlSeconds: ttlSeconds): Promise<boolean>
    ttl(key: CacheKey): Promise<number>

    incrBy(key: CacheKey, delta: number): Promise<number>
    decrBy(key: CacheKey, delta: number): Promise<number>
}
export interface redisCacheReadRepository {
    get(key: CacheKey): Promise<CacheValue | null>
    has(key: CacheKey): Promise<boolean>
    mget(keys: CacheKey[]): Promise<(CacheValue | null)[]>
}
export interface redisCacheAsideRepository {
    getOrSet(key: CacheKey,ttlSecond: ttlSeconds,compute: ComputerFn<CacheValue>): Promise<CacheValue>
}
