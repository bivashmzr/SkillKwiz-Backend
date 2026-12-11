import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "../routes/auth.routes.js";
import employerRoutes from "../routes/employer.routes.js";
import employeeRoutes from "../routes/employee.routes.js";
import { connectToDB } from "../config/db.js";

const app = express();

function isAllowedOrigin(origin) {
  if (!origin) return true;

  const allowed = new Set(
    [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      process.env.CLIENT_URL,
      process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
      process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
      process.env.VERCEL_PROJECT_PRODUCTION_URL &&
        `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
    ].filter(Boolean)
  );

  return allowed.has(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(async (req, res, next) => {
  try {
    await connectToDB();
    next();
  } catch (error) {
    console.error("Database connection failed", error);
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "SkillKwiz API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/employer", employerRoutes);
app.use("/api/employee", employeeRoutes);

export default app;