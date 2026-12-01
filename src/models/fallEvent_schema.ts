import mongoose from "mongoose";


interface IFallEvent {
    device: mongoose.Types.ObjectId;
    elderly: mongoose.Types.ObjectId;
    status: "FALL";
    detectedAt: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

const fallEventSchema = new mongoose.Schema<IFallEvent>(
  {
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true,
    },
    elderly: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Elderly",
      required: true,
    },
    status: {
      type: String,
      enum: ["FALL"],
      default: "FALL",
    },
    detectedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true }
);

fallEventSchema.index({
    elderly: 1,
    detectedAt: -1,
});

export default mongoose.model<IFallEvent>("FallEvent", fallEventSchema);