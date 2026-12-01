import activityType from "./activity_type.js";

export const FALL = "FALL";


const INPUT_MAP: Record<string, string> = {
  WALK: activityType.WALK,
  WALKING: activityType.WALK,
  JUMP: activityType.JUMP,
  JUMPING: activityType.JUMP,
  IDLE: activityType.IDLE,
  SIT: activityType.SIT,
  SITTING: activityType.SIT,
  STAND: activityType.STAND,
  STANDING: activityType.STAND,
  FALL: FALL,
  FALL_DETECTED: FALL,
};

export const normalizeActivity = (raw: unknown): string | null => {
  if (typeof raw !== "string") return null;
  return INPUT_MAP[raw.trim().toUpperCase()] ?? null;
};