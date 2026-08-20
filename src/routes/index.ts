import { Router } from "express";
import authRoutes from "./auth.routes";
import botRoutes from "./bot.routes";
import usersRoutes from "./users.routes";

const router = Router();

router.use(authRoutes);
router.use(usersRoutes);
router.use(botRoutes);

export default router;
