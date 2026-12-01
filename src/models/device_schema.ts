import mongoose from "mongoose";

interface IDevice {
    deviceId: string;
    elderly: mongoose.Types.ObjectId;
    status: "ACTIVE" | "INACTIVE";
    createdAt?: Date;
    updatedAt?: Date;
}

const deviceSchema = new mongoose.Schema<IDevice>(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
    },
    elderly: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Elderly",
      required: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IDevice>("Device", deviceSchema);