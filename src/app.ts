import cors from "cors";
import express from "express";
import { config } from "./config";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { articlesRouter } from "./modules/articles/articles.routes";
import { categoriesRouter } from "./modules/categories/categories.routes";
import { uploadsDir } from "./modules/uploads/storage";
import { uploadsRouter } from "./modules/uploads/uploads.routes";

export const app = express();

app.use(cors({ origin: config.frontendOrigin }));
app.use("/uploads", express.static(uploadsDir));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/categories", categoriesRouter);
app.use("/api/uploads", uploadsRouter);
app.use("/api/articles", articlesRouter);

app.use(notFoundHandler);
app.use(errorHandler);
