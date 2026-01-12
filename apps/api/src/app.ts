import cors from "cors";
import express from "express";
import { errorHandler } from "./errors";
import { router } from "./routes";

export const createApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/", router);

  app.use(errorHandler);

  return app;
};
