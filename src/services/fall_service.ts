import type mongoose from "mongoose";
import activities from "../models/activity_schema.js";
import fallEvents from "../models/fallEvent_schema.js";
import alerts from "../models/alert_schema.js";
import incidents from "../models/incident_schema.js";
import { broadcast } from "./realtime_service.js";   
type FallResult =
  | { duplicate: true }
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
  // 1) لو فيه Incident مفتوح للمسن، ده تكرار لنفس السقوط
  const openIncident = await incidents.exists({
    elderly: elderlyId,
    status: "OPEN",
  });

  if (openIncident) {
    return { duplicate: true };
  }

  // 2) وقت واحد لكل الخطوات
  const now = new Date();

  // 3) أهم حاجة الأول: سجل السقوط نفسه
  const fallEvent = await fallEvents.create({
    device: deviceId,
    elderly: elderlyId,
    status: "FALL",
    detectedAt: now,
  });

  // 4) التنبيه
  const alert = await alerts.create({
    elderly: elderlyId,
    fallEvent: fallEvent._id,
    type: "FALL_ALERT",
    status: "ACTIVE",
  });

  // 5) الحادثة
  const incident = await incidents.create({
    elderly: elderlyId,
    device: deviceId,
    fallEvent: fallEvent._id,
    startedAt: now,
    status: "OPEN",
  });

  // 6) نقفل الـ activity الحالية بوقت السقوط
  await activities.updateMany(
    { device: deviceId, endedAt: null },
    { $set: { endedAt: now } }
  );
 
    broadcast("FALL_DETECTED", {
    elderlyId: String(elderlyId),
    detectedAt: fallEvent.detectedAt,
  });

  return { duplicate: false, fallEvent, alert, incident };
};