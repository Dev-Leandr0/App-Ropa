import express from 'express';
import setupLogger from './shared/utils/logger.js';
import mainRoute from './routes/index.js';
import cookieParser from "cookie-parser";
import errorHandler from './shared/middleware/errorHandler.js';
import { requestId } from "./shared/middleware/requestId.js";

const app = express();

app.use(requestId);
setupLogger(app);

app.use(express.json());
app.use(cookieParser());

app.use("/api", mainRoute);

app.use(errorHandler)

export default app;
