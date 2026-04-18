import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tenantsRouter from "./tenants";
import branchesRouter from "./branches";
import menuRouter from "./menu";
import ordersRouter from "./orders";
import settingsRouter from "./settings";
import dashboardRouter from "./dashboard";
import generateRouter from "./generate";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tenantsRouter);
router.use(branchesRouter);
router.use(menuRouter);
router.use(ordersRouter);
router.use(settingsRouter);
router.use(dashboardRouter);
router.use(generateRouter);

export default router;
