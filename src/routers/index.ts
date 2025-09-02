import {Router} from "express";
import {notFound} from "../middlewares/errors/not-found.middlewares";

const router = Router();


router.use(notFound)

export default router