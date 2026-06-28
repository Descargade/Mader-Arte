import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import cookieParser from "cookie-parser";
import path from "path";
import router from "./routes";
import { logger } from "./lib/logger";
import { unsign } from "./lib/cookie-session";

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required but was not provided.");
}

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173", "http://localhost:3000"];

const app: Express = express();

if (process.env.VERCEL === "1") {
  app.set("trust proxy", 1);
}

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((req, _res, next) => {
  (req as any).session = {};
  const raw = (req as any).cookies?.["admin_session"];
  if (raw) {
    const unsigned = unsign(raw);
    if (unsigned) {
      const adminId = parseInt(unsigned, 10);
      if (!isNaN(adminId)) {
        (req as any).session = { adminId };
      }
    }
  }
  next();
});

// Serve uploaded images (only in non-serverless environments)
if (process.env.VERCEL !== "1") {
  const workspaceRoot = process.cwd().endsWith(path.join("artifacts", "api-server"))
    ? path.resolve(process.cwd(), "../..")
    : process.cwd();

  app.use("/uploads", express.static(path.resolve(workspaceRoot, "artifacts/mader-arte/public/uploads")));
}

app.use("/api", router);

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction): void => {
  logger.error({ err }, "Unhandled error");
  res.status(500).json({ error: "Error interno del servidor" });
});

export default app;
