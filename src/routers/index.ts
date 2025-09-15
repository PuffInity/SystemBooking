import {Router} from "express";
import {notFound} from "../middlewares/errors/not-found.middlewares.js";

const router = Router();


router.use(notFound)

export default router