import type mongoose from "mongoose";
import activities from "../models/activity_schema.js";
import fallEvents from "../models/fallEvent_schema.js";
import alerts from "../models/alert_schema.js";
import incidents from "../models/incident_schema.js";
import { broadcast } from "./realtime_service.js";

type FallResult =
  //| { duplicate: true }
  | {
      duplicate: false;
      fallEvent: InstanceType<typeof fallEvents>;
      alert: InstanceType<typeof alerts>;
      incident: InstanceType<typeof incidents>;
    };

export const registerFall = async (
  deviceId: mongoose.Types.ObjectId,
  elderlyId: mongoose.Types.ObjectId
): Promise<FallResult> => {
  const openIncident = await incidents.exists({ elderly: elderlyId, status: "OPEN" });
  //if (openIncident) return { duplicate: true };

  const now = new Date();
  const fallEvent = await fallEvents.create({
    device: deviceId,
    elderly: elderlyId,
    status: "FALL",
    detectedAt: now,
  });

  const alert = await alerts.create({
    elderly: elderlyId,
    fallEvent: fallEvent._id,
    type: "FALL_ALERT",
    status: "ACTIVE",
  });

  const incident = await incidents.create({
    elderly: elderlyId,
    device: deviceId,
    fallEvent: fallEvent._id,
    startedAt: now,
    status: "OPEN",
  });

  await activities.updateMany(
    { device: deviceId, endedAt: null },
    { $set: { endedAt: now } }
  );

  broadcast("FALL_DETECTED", {
    elderlyId: String(elderlyId),
    detectedAt: fallEvent.detectedAt,
    incidentId: String(incident._id),
  });

  return { duplicate: false, fallEvent, alert, incident };
};
