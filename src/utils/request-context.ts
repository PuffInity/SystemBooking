import {AsyncLocalStorage} from "node:async_hooks";

export type Context = { requestId?: string};

const storage = new AsyncLocalStorage<Context>();

export const RequestContext = {
    run<T>(ctx: Context, cb: () => T):T {
        return storage.run(ctx, cb);
    },

    get(): Context {
        return storage.getStore() ?? {}
    },

    getRequestId(): string | undefined {
        return storage.getStore()?.requestId;
    }
}