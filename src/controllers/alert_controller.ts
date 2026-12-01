import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import elderlies from "../models/elderly_schema.js";
import alerts from "../models/alert_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";

const getAlerts = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    const elderlyExists = await elderlies.exists({ _id: id });

    if (!elderlyExists) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    const list = await alerts
      .find({ elderly: id })
      .populate("fallEvent", "detectedAt status")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: {
        alerts: list,
      },
    });
  }
);

export { getAlerts };