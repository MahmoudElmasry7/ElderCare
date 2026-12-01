import mongoose from "mongoose";
import activityType from "../utils/activity_type.js";

interface IActivity {
    device: mongoose.Types.ObjectId;
    elderly: mongoose.Types.ObjectId;
    type: string;
    startedAt: Date;
    endedAt: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const activitySchema = new mongoose.Schema<IActivity>(
  {
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: [true, "Device is required"],
    },
    elderly: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Elderly",
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(activityType),
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

activitySchema.index({
    elderly: 1,
    startedAt: -1
});

activitySchema.index({
    device: 1,
    startedAt: -1
});

export default mongoose.model<IActivity>("Activity", activitySchema);


//[activityType.WALKING , activityType.STANDING , activityType.SLEEPING ,activityType.SITTING],