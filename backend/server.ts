import cors from "cors";
import express from "express";
import mongoose from "mongoose";

import authRoutes from "./routes/auth";

const app = express();
const port = Number(process.env.PORT) || 3000;
const allowedOrigins = process.env.FRONTEND_ORIGIN
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins?.length ? allowedOrigins : "http://localhost:5173" }));
app.use(express.json());
app.use("/api", authRoutes);

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing. Add it to the root .env file.");
}

try {
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB Atlas");
  app.listen(port, () => {
    console.log(`VV Login API is running at http://harshithaharsh.duckdns.org:${port}`);
  });
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("Could not connect to MongoDB:", message);
  process.exit(1);
}
