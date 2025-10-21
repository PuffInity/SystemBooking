export type CacheKey = string;
export type Namespace = string;
export type ttlSeconds = number;

export type CacheValue = string | Buffer;

export type JsonValue = unknown;

export type ComputerFn<T> = () => Promise<T> | T;