import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import incidents from "../models/incident_schema.js";
import elderlies from "../models/elderly_schema.js";
import asyncWrapper from "../middlewares/async_wrapper.js";
import AppError from "../utils/app_error.js";
import * as httpStatus from "../utils/https_status.js";
import { broadcast } from "../services/realtime_service.js";

const closeIncident = asyncWrapper(
  async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid incident id", 400, httpStatus.FAIL));
    }

    // تحديث مشروط: يقفل بس لو لسه OPEN (لو اتنين داسوا مع بعض، واحد بس ينجح)
    const incident = await incidents.findOneAndUpdate(
      { _id: id, status: "OPEN" },
      { $set: { status: "CLOSED", endedAt: new Date() } },
      { new: true }
    );

    if (!incident) {
      const exists = await incidents.exists({ _id: id });
      if (!exists) {
        return next(new AppError("Incident not found", 404, httpStatus.FAIL));
      }
      return next(new AppError("Incident already closed", 409, httpStatus.FAIL));
    }

    // أي شاشة تانية مفتوحة (داشبورد أو أبلكيشن) توقف الإنذار
    broadcast("INCIDENT_CLOSED", {
      elderlyId: String(incident.elderly),
      incidentId: String(incident._id),
    });

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { incident },
    });
  }
);

const getElderlyIncidents = asyncWrapper(
  async (
    req: Request<{ id: string }, {}, {}, { status?: string }>,
    res: Response,
    next: NextFunction
  ) => {
    const { id } = req.params;
    const { status } = req.query;

    if (!mongoose.isValidObjectId(id)) {
      return next(new AppError("Invalid elderly id", 400, httpStatus.FAIL));
    }

    if (status !== undefined && !["OPEN", "CLOSED"].includes(status)) {
      return next(new AppError("status must be OPEN or CLOSED", 400, httpStatus.FAIL));
    }

    if (!(await elderlies.exists({ _id: id }))) {
      return next(new AppError("Elderly not found", 404, httpStatus.FAIL));
    }

   const filter: { elderly: string; status?: "OPEN" | "CLOSED" } = { elderly: id };
   if (status === "OPEN" || status === "CLOSED") filter.status = status;

    const list = await incidents.find(filter).sort({ startedAt: -1 }).limit(50);

    res.status(200).json({
      status: httpStatus.SUCCESS,
      data: { incidents: list },
    });
  }
);

export { closeIncident, getElderlyIncidents };