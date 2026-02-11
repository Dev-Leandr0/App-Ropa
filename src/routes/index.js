import { Router } from "express";
import registerRoutes from "../features/auth/routes/authRoutes.js";
import sessionRouter from "../features/session/routes/sessionRoutes.js"

const mainRoute = Router();

mainRoute.use("/auth", registerRoutes);
mainRoute.use("/sessions", sessionRouter);

export default mainRoute;
