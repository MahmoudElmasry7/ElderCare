import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import elderlies from "../models/elderly_schema.js";
import activities from "../models/activity_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";

const getCurrentActivity = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    const elderlyExists = await elderlies.exists({ _id: id });

    if (!elderlyExists) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    const current = await activities
      .findOne({ elderly: id, endedAt: null })
      .sort({ startedAt: -1 });

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: {
        current: current
          ? { type: current.type, startedAt: current.startedAt }
          : null,
        serverTime: new Date(),
      },
    });
  }
);

const getActivities = asyncWrapper(
  async (
    req: Request<{ id: string }, {}, {}, { limit?: string }>,
    res: Response,
    next: NextFunction
  ) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    const elderlyExists = await elderlies.exists({ _id: id });

    if (!elderlyExists) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    // limit افتراضي 20، وأقل حاجة 1، وأكتر حاجة 100
    const parsed = parseInt(req.query.limit ?? "20", 10) || 20;
    const limit = Math.min(Math.max(parsed, 1), 100);

    const list = await activities
      .find({ elderly: id })
      .sort({ startedAt: -1 })
      .limit(limit);

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { activities: list },
    });
  }
);

export { getCurrentActivity, getActivities };