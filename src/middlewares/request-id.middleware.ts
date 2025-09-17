import type {Request, Response, NextFunction} from 'express';
import {randomUUID} from 'node:crypto';
import {RequestContext} from '../utils/request-context.js';

const HEADER = 'x-request-id';

function sanitizeIncomingId(id: string | null): string | undefined {
    if (!id) return undefined;
    if (id.length > 200) return undefined;
    if (!/^[a-zA-Z0-9._-]+$/.test(id)) return undefined;
    return id;
}

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
    const incoming = sanitizeIncomingId(req.header(HEADER) ?? null);
    const requestId = incoming ?? randomUUID();

    (req as Request & { requestId?: string }).requestId = requestId;
    res.setHeader(HEADER, requestId);

    RequestContext.run({requestId}, next);
}