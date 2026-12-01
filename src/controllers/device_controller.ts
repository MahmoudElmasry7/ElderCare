import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import devices from "../models/device_schema.js";
import elderlies from "../models/elderly_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";

interface DeviceDTO {
  deviceId: string;
  elderly: string;
}

interface UpdateDeviceDTO {
  status?: "ACTIVE" | "INACTIVE";
}

const ELDERLY_FIELDS = "name age address";

const createDevice = asyncWrapper(
  async (
    req: Request<{}, {}, DeviceDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { deviceId, elderly } = req.body;

    if (!deviceId || !elderly) {
      return next(
        new AppError("deviceId and elderly are required", 400, httpStatus.FAIL)
      );
    }

    if (!mongoose.isValidObjectId(elderly)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    const elderlyExists = await elderlies.exists({ _id: elderly });

    if (!elderlyExists) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    const deviceIdTaken = await devices.exists({ deviceId: deviceId.trim() });

    if (deviceIdTaken) {
      return next(
        new AppError("Device ID already registered", 409, httpStatus.FAIL)
      );
    }

    const elderlyHasDevice = await devices.exists({ elderly });

    if (elderlyHasDevice) {
      return next(
        new AppError("This elderly already has a device", 409, httpStatus.FAIL)
      );
    }

    const device = await devices.create({ deviceId, elderly });

    await device.populate("elderly", ELDERLY_FIELDS);

    res.status(201).json({
      status: httpStatus.SUCCESS,
      data: { device },
    });
  }
);

const getAllDevices = asyncWrapper(async (req: Request, res: Response) => {
  const allDevices = await devices
    .find()
    .populate("elderly", ELDERLY_FIELDS)
    .sort({ createdAt: -1 });

  res.status(200).json({
    status: httpStatus.SUCCESS,
    data: { devices: allDevices },
  });
});

const getDevice = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid device id", 400, httpStatus.FAIL));
    }

    const device = await devices.findById(id).populate("elderly", ELDERLY_FIELDS);

    if (!device) {
      return next(new AppError("Device not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { device },
    });
  }
);

const updateDevice = asyncWrapper(
  async (
    req: Request<{ id: string }, {}, UpdateDeviceDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid device id", 400, httpStatus.FAIL));
    }

    // نسمح بتعديل الـ status بس
    const { status } = req.body;

    const device = await devices
      .findByIdAndUpdate(id, { status }, { new: true, runValidators: true })
      .populate("elderly", ELDERLY_FIELDS);

    if (!device) {
      return next(new AppError("Device not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { device },
    });
  }
);

const deleteDevice = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid device id", 400, httpStatus.FAIL));
    }

    const device = await devices.findByIdAndDelete(id);

    if (!device) {
      return next(new AppError("Device not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: null,
    });
  }
);

export { createDevice, getAllDevices, getDevice, updateDevice, deleteDevice };