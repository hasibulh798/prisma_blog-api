import express from "express";
import { postRouter } from "./module/post.router";
import { toNodeHandler } from "better-auth/node";
import cors from 'cors'
import { auth } from "./lib/auth";

const app = express();

// midleware
app.use(express.json());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}))

app.all('/api/auth/{*any}', toNodeHandler(auth));
// post module routes
app.use("/api/v1/posts", postRouter);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});

export default app;
