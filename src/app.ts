import express from "express";
import * as path from "node:path";
import cookieParser from "cookie-parser";

import {authLimiter,applySecurity} from './config/security'

const app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(applySecurity)
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));


export default app;