import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import explainRoute from "./routes/explain";

dotenv.config();

const app = express();

/**
 * CORS
 */
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
  }),
);

/**
 * Body Parser
 */
app.use(
  express.json({
    limit: "1mb",
  }),
);

/**
 * Health Check
 */
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Equation Playground AI Backend",
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */
app.use("/api/explain", explainRoute);

/**
 * Server
 */
const PORT = parseInt(process.env.PORT || "5000", 10);

app.listen(PORT, () => {
  console.log(`[server] Equation Playground backend running on port ${PORT}`);

  if (!process.env.OPENAI_API_KEY) {
    console.warn("[server] WARNING: OPENAI_API_KEY is not configured.");
  }
});
