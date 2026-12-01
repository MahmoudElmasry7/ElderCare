import mongoose from "mongoose"
import userRole from "../utils/user_role.js";

interface IUser {
    name : string,
    email : string ,
    password : string,
    role:string,
    createdAt?: Date,
    updatedAt?: Date
}

const userSchema = new mongoose.Schema<IUser>({
    name: {
      type: String,
      required: true,
      
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
     
    },
    password: {
      type: String,
      required: true,
    
    },
    role: {
      type: String,
      enum: [userRole.ADMIN , userRole.CAREGIVERS],
      default: userRole.CAREGIVERS,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>("User", userSchema);
