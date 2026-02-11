import morgan from "morgan";
import pino from "pino";
import pinoHttp from "pino-http";
import { config } from "../config/env.js";

// Configura el logger en la app de Express
const isDev = config.NODE_ENV === "development";

export const logger = pino(
  {
    level: "info",
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "res.headers.set-cookie",
      ],
      remove: true,
    },
  },
  isDev
    ? pino.transport({
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          singleLine: true,
          ignore: "pid,hostname",
        },
      })
    : undefined
);

const setupLogger = (app) => {
  // Pino siempre activo (logs estructurados)
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.id,
      serializers: {
        req: (req) => ({
          id: req.id,
          method: req.method,
          url: req.url,
          remoteAddress: req.remoteAddress,
        }),
        res: (res) => ({
          statusCode: res.statusCode,
        }),
      },
      customProps: (req) => ({
        requestId: req.id,
        userId: req.user?.sub || null,
      }),
    })
  );

  // Morgan solo en dev
  if (config.NODE_ENV === "development") {
    const logFormat = config.MORGAN_LOG;
    console.log(`\n🟢 Morgan activo en modo: ${logFormat}`);
    app.use(morgan(logFormat));
    return;
  }
};

export default setupLogger;
