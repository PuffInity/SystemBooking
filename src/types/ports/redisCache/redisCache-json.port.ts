import {CacheKey, ttlSeconds, JsonValue, ComputerFn, CacheValue} from "../../redisCache/redisCache.type.js";


export interface RedisCacheJsonReadRepository {
    getJSON<T = JsonValue>(key: CacheKey):Promise<T | null>
}
export interface RedisCacheJsonWriteRepository {
    setJSON<T = JsonValue>(key: CacheKey, value: T, ttlSeconds?: ttlSeconds): Promise<void>

    delJSON(key: CacheKey): Promise<number>
}
export interface RedisCacheJsonAsideRepository {
    getOrSetJSON<T = JsonValue> (key: CacheKey, ttlSeconds: ttlSeconds, compute:ComputerFn<T>): Promise<T>
}