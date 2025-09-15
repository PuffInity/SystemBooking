import express from "express";
import {errorHandler} from "./middlewares/errors/error-Handler.middlewares.js";
import {applySecurity,authLimiter} from "./config/security.js";
import {requestLogger} from "./utils/logger/logger.js";
import * as path from 'node:path'
import {fileURLToPath} from "node:url";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express();

app.use(requestLogger)

app.set('trust proxy', 1);
app.set('views', path.join(__dirname,'views'));
app.set('view engine', 'ejs');

applySecurity(app)

app.use(express.static(path.join(__dirname, 'public')))
app.use(authLimiter)


app.use(errorHandler)

export default app