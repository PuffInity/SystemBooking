// src/config/security.ts
import type { Application, RequestHandler } from "express";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import compression from "compression";
import session from 'express-session'
import cookieParser from "cookie-parser";
import {createAppLogger} from "../utils/logger/logger.js";

const securityLogger = createAppLogger({service: 'security'})
const isProd = process.env.NODE_ENV === 'production'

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
    securityLogger.info('Body parser enabled',{limit: "200kb"})

    app.use(cookieParser())
    securityLogger.info('Cookie parser enabled')


    const whitelist = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
        .split(",")
        .map(s => s.trim());

    app.use(cors({
        origin: (origin, cb) => {
            if (!origin || whitelist.includes(origin)) return cb(null, true);
            securityLogger.warn('Request to an unknown domain - Blocked',{ domain:origin})
            return  cb(new Error("Not allowed by CORS"));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["content-type", "authorization"],
        optionsSuccessStatus: 204,
    }));
    securityLogger.info('Cors enabled',{whitelist: whitelist})

    app.use(helmet({
        contentSecurityPolicy: isProd ? { useDefaults: true } : false,
        frameguard: { action: "deny" },
        referrerPolicy: { policy: "no-referrer" },
        hsts: isProd ? {
            maxAge: 15552000,
            preload: true
        } : false,
        crossOriginOpenerPolicy: { policy: "same-origin" },
        crossOriginResourcePolicy: { policy: "same-origin" },
        crossOriginEmbedderPolicy: process.env.COEP_DISABLED ? false : undefined,
    }));

    securityLogger.info('Helmet enabled', {
        csp: isProd ? 'on' : 'off',
        hsts: isProd ? 'on' : 'off',
        coepDisabled: Boolean(process.env.COEP_DISABLED)
    })


    app.use(rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
        standardHeaders: true,
        legacyHeaders: false,
        message: "Too many requests, please try again later",
        handler: (req,res) => {
            securityLogger.warn('Rate limit exceeded', {
                ip: req.ip,
                method: req.method,
                originalUrl: req.originalUrl,
            });
            res.status(429).send('Too many requests, please try again later')
        },
    }));
    securityLogger.info('Global rateLimit enabled', {windowMs: 15 * 60 * 1000, max: 100})

    app.use(hpp());
    securityLogger.info('hpp enabled')

    app.use(compression({
        threshold: 1024,
        filter: (req, res) => {
            if (req.headers["x-no-compress"]) return false;
            return compression.filter(req, res);
        },
    }));
    securityLogger.info('compression enabled', {thresholdBytes: 1024})

    app.use(session({
        name: 'sessionId',
        secret: process.env.SESSION_SECRET || 'Test',
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: isProd,
            httpOnly: true,
            maxAge: 1000 * 60 * 30,
            sameSite: "strict",
        }
    }))
    securityLogger.info('session enabled', {
        cookie: {
            secure: isProd,
            httpOnly: true,
            maxAgeMs: 1000 * 60 * 30,
            sameSite: 'strict',
        }
    })
    if(isProd && !process.env.SESSION_SECRET) {
        securityLogger.warn('SESSION_SECRET is not set - using fallback')
    }


}