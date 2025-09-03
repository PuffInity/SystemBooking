import express from "express";
import {errorHandler} from "./middlewares/errors/error-Handler.middlewares";
import {applySecurity,authLimiter} from "./config/security";
import {requestLogger} from "./utils/logger/logger";
import * as path from 'node:path'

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