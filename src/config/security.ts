// src/config/security.ts
import type { Application, RequestHandler,Request } from "express";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import compression from "compression";
import session from 'express-session'
import cookieParser from "cookie-parser";


export const authLimiter: RequestHandler =
    rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: "Too many login attempts, try again later",
});

export function applySecurity(app: Application): void {


    app.use(express.json({ limit: "200kb" }));
    app.use(express.urlencoded({ limit: "200kb", extended: false }));
    app.use(cookieParser())


    const whitelist = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
        .split(",")
        .map(s => s.trim());

    app.use(cors({
        origin: (origin, cb) => {
            if (!origin || whitelist.includes(origin)) return cb(null, true);
            cb(new Error("Not allowed by CORS"));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["content-type", "authorization"],
        optionsSuccessStatus: 204,
    }));


    app.use(helmet({
        contentSecurityPolicy: process.env.NODE_ENV === "production" ? { useDefaults: true } : false,
        frameguard: { action: "deny" },
        referrerPolicy: { policy: "no-referrer" },
        hsts: process.env.NODE_ENV === "production" ? {
            maxAge: 15552000,
            preload: true
        } : false,
        crossOriginOpenerPolicy: { policy: "same-origin" },
        crossOriginResourcePolicy: { policy: "same-origin" },
        crossOriginEmbedderPolicy: process.env.COEP_DISABLED ? false : undefined,
    }));


    app.use(rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        standardHeaders: true,
        legacyHeaders: false,
        message: "Too many requests, please try again later",
        keyGenerator: (req: Request) => req.ip ?? "undefined",
    }));

    app.use(hpp());

    app.use(compression({
        threshold: 1024,
        filter: (req, res) => {
            if (req.headers["x-no-compress"]) return false;
            return compression.filter(req, res);
        },
    }));

    app.use(session({
        name: 'sessionId',
        secret: process.env.SESSION_SECTET!,
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: process.env.NODE_ENV === 'production',
            httpOnly: true,
            maxAge: 1000 * 60 * 30,
            sameSite: "strict",
        }
    }))


}