import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import projectsRouter from "./projects";
import servicesRouter from "./services";
import materialsRouter from "./materials";
import quotesRouter from "./quotes";
import statsRouter from "./stats";
import settingsRouter from "./settings";
import productsRouter from "./products";
import ordersRouter from "./orders";
import notificationsRouter from "./notifications";
import mediaRouter from "./media";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(projectsRouter);
router.use(servicesRouter);
router.use(materialsRouter);
router.use(quotesRouter);
router.use(statsRouter);
router.use(settingsRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(notificationsRouter);
router.use(mediaRouter);

export default router;
