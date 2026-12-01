import mongoose from "mongoose";
interface IElderly {
    name: string;
    age: number;
    address: string;
    caregivers: mongoose.Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}

const elderlySchema = new mongoose.Schema<IElderly>(
  {
    name: {
      type: String,
      required: true,
     
    },
    age: {
      type: Number,
      required: true,
      
    },
    address: {
      type: String,
      trim: true,     
    },
    caregivers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model<IElderly>("Elderly", elderlySchema);