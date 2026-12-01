import type { Request, Response, NextFunction } from "express";
import devices from "../models/device_schema.js";
import activities from "../models/activity_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";
import { FALL, normalizeActivity } from "../utils/device_inputs.js";
import { registerFall } from "../services/fall_service.js";
import { broadcast } from "../services/realtime_service.js";

interface ActivityDTO {
  deviceId: string;
  activity: string;
}

const reportActivity = asyncWrapper(
  async (
    req: Request<{}, {}, ActivityDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { deviceId, activity } = req.body ?? {};

    // 1) التحقق من الـ body
    if (typeof deviceId !== "string" || !deviceId.trim()) {
      return next(new AppError("deviceId is required", 400, httpStatus.FAIL));
    }

    const normalized = normalizeActivity(activity);

    if (!normalized) {
      return next(
        new AppError(
          "Unknown activity. Allowed: WALK, JUMP, IDLE, SIT, STAND, FALL",
          400,
          httpStatus.FAIL
        )
      );
    }

    // 2) الجهاز
    const device = await devices.findOne({ deviceId: deviceId.trim() });

    if (!device) {
      return next(new AppError("Device not found", 404, httpStatus.FAIL));
    }

    if (device.status !== "ACTIVE") {
      return next(new AppError("Device is inactive", 403, httpStatus.FAIL));
    }

    // 3) السقوط
    if (normalized === FALL) {
      const result = await registerFall(device._id, device.elderly);

      if (result.duplicate) {
        res.status(200).json({
          status: httpStatus.SUCCESS,
          data: { fall: true, duplicate: true },
        });
        return;
      }

      res.status(201).json({
        status: httpStatus.SUCCESS,
        data: {
          fall: true,
          duplicate: false,
          fallEventId: String(result.fallEvent._id),
          alertId: String(result.alert._id),
          incidentId: String(result.incident._id),
          detectedAt: result.fallEvent.detectedAt,
        },
      });
      return;
    }

    // 4) تغيّر حالة عادي
    const current = await activities
      .findOne({ device: device._id, endedAt: null })
      .sort({ startedAt: -1 });

    if (current && current.type === normalized) {
      res.status(200).json({
        status: httpStatus.SUCCESS,
        data: {
          changed: false,
          current: { type: current.type, startedAt: current.startedAt },
        },
      });
      return;
    }

    const now = new Date();

    await activities.updateMany(
      { device: device._id, endedAt: null },
      { $set: { endedAt: now } }
    );

    const newActivity = await activities.create({
      device: device._id,
      elderly: device.elderly,
      type: normalized,
      startedAt: now,
      endedAt: null,
    });

    broadcast("ACTIVITY_UPDATED", {
      elderlyId: String(device.elderly),
      type: newActivity.type,
      startedAt: newActivity.startedAt,
    });

    res.status(201).json({
      status: httpStatus.SUCCESS,
      data: {
        changed: true,
        current: { type: newActivity.type, startedAt: newActivity.startedAt },
        previous: current
          ? {
              type: current.type,
              durationSeconds: Math.round(
                (now.getTime() - current.startedAt.getTime()) / 1000
              ),
            }
          : null,
      },
    });
  }
);

export { reportActivity };


/*
import type { Request, Response, NextFunction } from "express";
import devices from "../models/device_schema.js";
import activities from "../models/activity_schema.js";
import activityType from "../utils/activity_type.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";
import { broadcast } from "../services/realtime_service.js";
const ACTIVITY_VALUES: string[] = Object.values(activityType);

interface ActivityDTO {
  deviceId: string;
  activity: string;
}

const reportActivity = asyncWrapper(
  async (
    req: Request<{}, {}, ActivityDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { deviceId, activity } = req.body ?? {};

    // 1) التحقق من الـ body
    if (typeof deviceId !== "string" || !deviceId.trim()) {
      return next(new AppError("deviceId is required", 400, httpStatus.FAIL));
    }

    if (typeof activity !== "string" || !ACTIVITY_VALUES.includes(activity)) {
        return next(
           new AppError(
            `activity must be one of: ${ACTIVITY_VALUES.join(", ")}`,
             400,
             httpStatus.FAIL
    )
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

    // 3) الـ current activity (لو فيه تكرار قديم ناخد الأحدث)
    const current = await activities
      .findOne({ device: device._id, endedAt: null })
      .sort({ startedAt: -1 });

    // 4) نفس الحالة: مفيش تغيير
    if (current && current.type === activity) {
      res.status(200).json({
        status: httpStatus.SUCCESS,
        data: {
          changed: false,
          current: { type: current.type, startedAt: current.startedAt },
        },
      });
      return
    }

    // 5) الحالة اتغيرت (أو أول رسالة)
    const now = new Date();

    // نقفل كل المفتوح للجهاز ده (مش واحدة بس) عشان نتحمى من التكرار
    await activities.updateMany(
      { device: device._id, endedAt: null },
      { $set: { endedAt: now } }
    );

    const newActivity = await activities.create({
      device: device._id,
      elderly: device.elderly,
      type: activity,
      startedAt: now,
      endedAt: null,
    });

    broadcast("ACTIVITY_UPDATED", {
    elderlyId: String(device.elderly),
    type: newActivity.type,
    startedAt: newActivity.startedAt,
});


    // 6) الرد
    res.status(201).json({
      status: httpStatus.SUCCESS,
      data: {
        changed: true,
        current: { type: newActivity.type, startedAt: newActivity.startedAt },
        previous: current
          ? {
              type: current.type,
              durationSeconds: Math.round(
                (now.getTime() - current.startedAt.getTime()) / 1000
              ),
            }
          : null,
      },
    });
  }
);

export { reportActivity };
*/