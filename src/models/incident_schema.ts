import mongoose from "mongoose";

interface IIncident {
    elderly: mongoose.Types.ObjectId;
    device: mongoose.Types.ObjectId;
    fallEvent: mongoose.Types.ObjectId;
    startedAt: Date;
    endedAt: Date | null;
    status: "OPEN"|"CLOSED";
    createdAt?: Date;
    updatedAt?: Date;
}

const incidentSchema = new mongoose.Schema<IIncident>(
  {
    elderly: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Elderly",
      required: true,
    },
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true,
    },
    fallEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FallEvent",
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["OPEN" , "CLOSED"],
      default: "OPEN",
    },
  },
  { timestamps: true }
);

incidentSchema.index({ 
    elderly: 1, 
    status: 1, 
    startedAt: -1 
});

export default mongoose.model<IIncident>("Incident", incidentSchema);