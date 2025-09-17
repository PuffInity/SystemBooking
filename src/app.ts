import express from "express";
import {errorHandler} from "./middlewares/errors/error-Handler.middlewares.js";
import {applySecurity, authLimiter} from "./config/security.js";
import {requestLogger} from "./utils/logger/logger.js";
import {createAppLogger} from "./utils/logger/logger.js";
import {requestIdMiddleware} from "./middlewares/request-id.middleware.js";
import * as path from 'node:path'
import {fileURLToPath} from "node:url";

const appLogger = createAppLogger({service: 'app'})

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const viewsPath = path.join(__dirname, 'views');
const staticDir = path.join(__dirname, 'public')

const app = express();

app.use(requestIdMiddleware)

app.use(requestLogger)

appLogger.info('Express app initializing...')

app.set('trust proxy', 1);
appLogger.info('Trust proxy enabled', {hopCount: 1})


app.set('views', viewsPath);
app.set('view engine', 'ejs');
appLogger.info('view engine configured', {engine: 'ejs', path: viewsPath})

applySecurity(app)
appLogger.info('security stack applied');

app.use(express.static(staticDir))
appLogger.info('Static files served', {path: staticDir})

app.use(authLimiter)
appLogger.info('Auth rate limiter attached')


app.use(errorHandler)

export default app