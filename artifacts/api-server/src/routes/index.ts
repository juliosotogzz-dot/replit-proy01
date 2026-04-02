import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./v1/auth";
import employeesRouter from "./v1/employees";
import customersRouter from "./v1/customers";
import vehiclesRouter from "./v1/vehicles";
import servicesRouter from "./v1/services";
import quotesRouter from "./v1/quotes";
import workOrdersRouter from "./v1/workOrders";
import { requiresAuth } from "../middleware/auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);

router.use(requiresAuth);

router.use(employeesRouter);
router.use(customersRouter);
router.use(vehiclesRouter);
router.use(servicesRouter);
router.use(quotesRouter);
router.use(workOrdersRouter);

export default router;
