import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import elderlies from "../models/elderly_schema.js";
import users from "../models/user_schema.js";
import devices from "../models/device_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";
import userRole from "../utils/user_role.js";

interface ElderlyDTO {
  name: string;
  age: number;
  address: string;
  caregivers?: string[];
}

interface CaregiverDTO {
  caregiverId: string;
}

const CAREGIVER_FIELDS = "name email role";

const createElderly = asyncWrapper(
  async (
    req: Request<{}, {}, ElderlyDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { name, age, address, caregivers = [] } = req.body;

    if (!Array.isArray(caregivers)) {
      return next(
        new AppError("caregivers must be an array", 400, httpStatus.FAIL)
      );
    }

    // نشيل التكرار لو نفس الـ id اتبعت مرتين
    const uniqueIds = [...new Set(caregivers)];

    if (!uniqueIds.every((id) => mongoose.isValidObjectId(id))) {
      return next(new AppError("Invalid caregiver id", 400, httpStatus.FAIL));
    }

    // نتأكد إن كلهم موجودين وكلهم CAREGIVER
    const found = await users.countDocuments({
      _id: { $in: uniqueIds },
      role: userRole.CAREGIVERS,
    });

    if (found !== uniqueIds.length) {
      return next(
        new AppError("One or more caregivers not found", 404, httpStatus.FAIL)
      );
    }

    const elderly = await elderlies.create({
      name,
      age,
      address,
      caregivers: uniqueIds,
    });

    await elderly.populate("caregivers", CAREGIVER_FIELDS);

    res.status(201).json({
      status: httpStatus.SUCCESS,
      data: { elderly },
    });
  }
);

const getAllElderly = asyncWrapper(
  async (req: Request, res: Response) => {
    const list = await elderlies
      .find()
      .populate("caregivers", CAREGIVER_FIELDS)
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { elderly: list },
    });
  }
);

const getElderly = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    const elderly = await elderlies
      .findById(id)
      .populate("caregivers", CAREGIVER_FIELDS);

    if (!elderly) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { elderly },
    });
  }
);

const updateElderly = asyncWrapper(
  async (
    req: Request<{ id: string }, {}, Partial<ElderlyDTO>>,
    res: Response,
    next: NextFunction
  ) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    // نسمح بتعديل الحقول دي بس (مش caregivers)
    const { name, age, address } = req.body;

    const elderly = await elderlies.findByIdAndUpdate(
      id,
      { name, age, address },
      { new: true, runValidators: true }
    );

    if (!elderly) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { elderly },
    });
  }
);

const deleteElderly = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    const hasDevice = await devices.exists({ elderly: id });

    if (hasDevice) {
      return next(
        new AppError(
          "Cannot delete elderly who has a linked device",
          409,
          httpStatus.FAIL
        )
      );
    }

    const elderly = await elderlies.findByIdAndDelete(id);

    if (!elderly) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: null,
    });
  }
);

const addCaregiver = asyncWrapper(
  async (
    req: Request<{ id: string }, {}, CaregiverDTO>,
    res: Response,
    next: NextFunction
  ) => {
    const { id } = req.params;
    const { caregiverId } = req.body;

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(caregiverId)) {
      return next(new AppError("Invalid id", 400, httpStatus.FAIL));
    }

    const caregiver = await users.findById(caregiverId);

    if (!caregiver || caregiver.role !== userRole.CAREGIVERS) {
      return next(new AppError("Caregiver not found", 404, httpStatus.FAIL));
    }

    // $addToSet يمنع تكرار نفس الراعي
    const elderly = await elderlies
      .findByIdAndUpdate(
        id,
        { $addToSet: { caregivers: caregiverId } },
        { new: true }
      )
      .populate("caregivers", CAREGIVER_FIELDS);

    if (!elderly) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { elderly },
    });
  }
);

const removeCaregiver = asyncWrapper(
  async (
    req: Request<{ id: string; caregiverId: string }>,
    res: Response,
    next: NextFunction
  ) => {
    const { id, caregiverId } = req.params;

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(caregiverId)) {
      return next(new AppError("Invalid id", 400, httpStatus.FAIL));
    }

    const elderly = await elderlies
      .findByIdAndUpdate(
        id,
        { $pull: { caregivers: caregiverId } },
        { new: true }
      )
      .populate("caregivers", CAREGIVER_FIELDS);

    if (!elderly) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { elderly },
    });
  }
);

export {
  createElderly,
  getAllElderly,
  getElderly,
  updateElderly,
  deleteElderly,
  addCaregiver,
  removeCaregiver,
};