import { model, models, Schema } from "mongoose";

const UserSchema = new Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  image: String,
  // Zid el champ hedha bech MongoDB ya3ref win ysajjel el panier
  cart: { type: Array, default: [] }, 
}, { timestamps: true });

export const User = models?.User || model("User", UserSchema);