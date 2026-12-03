import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import express, { type NextFunction, type Request, type Response } from "express";
import "dotenv/config";
import mongoose from "mongoose";
import { createServer } from "node:http";
import * as httpStatus from "./utils/https_status.js";
import AppError from "./utils/app_error.js";
import authRoutes from "./routes/auth_routes.js";
import elderlyRoutes from "./routes/elderly_routes.js";
import deviceRoutes from "./routes/device_routes.js";
import deviceActivityRoutes from "./routes/device_activity_routes.js";
import incidentRoutes from "./routes/incident_routes.js";
import { initSocketIO } from "./services/realtime_service.js";
import cors from "cors";

const app = express();
const port: number | string = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/api/auth", authRoutes);
app.use("/api/elderly", elderlyRoutes);
app.use("/api/device", deviceRoutes);
app.use("/api/device-activity", deviceActivityRoutes);
app.use("/api/incidents", incidentRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({ status: httpStatus.ERROR, message: "this resource is not found" });
});

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof AppError) {
    res.status(error.statuscode).json({
      status: error.statustext,
      message: error.message,
      code: error.statuscode,
      data: null,
    });
    return;
  }

  res.status(500).json({
    status: httpStatus.ERROR,
    message: "Internal Server Error",
    code: 500,
    data: null,
  });
});

const url = process.env.MONGO_URL;
if (!url) throw new Error("MONGO_URL is required");

mongoose.connect(url);
const db = mongoose.connection;
db.on("error", () => console.log("connection error"));
db.once("open", () => console.log("connection to db!"));

const server = createServer(app);
initSocketIO(server);
server.listen(port, () => console.log(`server listen on port ${port}!`));