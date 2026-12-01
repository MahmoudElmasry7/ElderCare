import type { Request, Response, NextFunction } from "express";
import devices from "../models/device_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";
import { registerFall } from "../services/fall_service.js";
const FALL_EVENT = "FALL_DETECTED";

interface EventDTO {
  deviceId: string;
  event: string;
}

const reportEvent = asyncWrapper(
  async (
    req: Request<{}, {}, EventDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { deviceId, event } = req.body ?? {};

    // 1) التحقق من الـ body
    if (typeof deviceId !== "string" || !deviceId.trim()) {
      return next(new AppError("deviceId is required", 400, httpStatus.FAIL));
    }

    if (event !== FALL_EVENT) {
      return next(
        new AppError(`event must be: ${FALL_EVENT}`, 400, httpStatus.FAIL)
      );
    }

    // 2) نجيب الجهاز
    const device = await devices.findOne({ deviceId: deviceId.trim() });

    if (!device) {
      return next(new AppError("Device not found", 404, httpStatus.FAIL));
    }

    if (device.status !== "ACTIVE") {
      return next(new AppError("Device is inactive", 403, httpStatus.FAIL));
    }

    // 3) الشغل الفعلي في الـ service
    const result = await registerFall(device._id, device.elderly);

    if (result.duplicate) {
      res.status(200).json({
        status: httpStatus.SUCCESS,
        data: { duplicate: true },
      });
      return;
    }

    res.status(201).json({
      status: httpStatus.SUCCESS,
      data: {
        duplicate: false,
        fallEventId: String(result.fallEvent._id),
        alertId: String(result.alert._id),
        incidentId: String(result.incident._id),
        detectedAt: result.fallEvent.detectedAt,
      },
    });
  }
);

export { reportEvent };