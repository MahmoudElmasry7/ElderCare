import mongoose from "mongoose";


interface IAlert {
    elderly: mongoose.Types.ObjectId;
    fallEvent: mongoose.Types.ObjectId;
    type: "FALL_ALERT";
    status:"ACTIVE"|"ACKNOWLEDGED" ;
    acknowledgedAt: Date | null;
    acknowledgedBy: mongoose.Types.ObjectId | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const alertSchema = new mongoose.Schema<IAlert>(
  {
    elderly: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Elderly",
      required: [true, "Elderly is required"],
    },
    fallEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FallEvent",
      required: [true, "FallEvent is required"],
    },
    type: {
      type: String,
      enum: ["FALL_ALERT"],
      default: "FALL_ALERT",
      required: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE" , "ACKNOWLEDGED"],
      default: "ACTIVE",
      required: true,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
    acknowledgedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    }
  },
  { timestamps: true }
);

alertSchema.index({
    elderly: 1,
    createdAt: -1,
});

export default mongoose.model<IAlert>("Alert", alertSchema);