import cors from "cors";
import express from "express";
import routes from "./routes";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  app.get("/", (_req, res) => {
    res.json({ data: "It Works!" });
  });

  app.use("/api", routes);

  return app;
}

export const app = createApp();
