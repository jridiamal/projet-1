import { model, models, Schema } from "mongoose";

const UserSchema = new Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  image: String,
  // HEDHI EL MOHIMMA:
  cart: { type: Array, default: [] }, 
}, { timestamps: true });

export const User = models?.User || model("User", UserSchema);