import express from "express";
import * as path from "node:path";
import cookieParser from "cookie-parser";
import {requestLogger} from './utils/logger/logger'

const app = express();

app.use(requestLogger)
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));


export default app;