import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import "dotenv/config";
import express from "express";
import { auth } from "./lib/auth";
import { commentRoute } from "./module/comments/comment.route";
import { postRouter } from "./module/post/post.route";
import errorHandler from "./middleware/globalErrorHandler";
import { notFound } from "./middleware/notFound";

const app = express();
// midleware
app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);

app.all("/api/auth/{*any}", toNodeHandler(auth));
// post module routes
app.use("/api/v1/posts", postRouter);

// comment module routes
app.use("/api/v1/comments", commentRoute);

app.get("/", (req, res) => {
  res.send("Welcome to Prisma Blog API");
});
app.use(notFound)
app.use(errorHandler)

export default app;
