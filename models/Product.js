import mongoose, { model, Schema, models } from "mongoose";

const ProductSchema = new Schema(
  {
    title: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    images: [{ type: String }],
    reference: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    // نردوها Object بسيط ونزيدو strict: false باش يقبل أي Key جديد
    properties: { type: Object, default: {} }, 
    outOfStock: { type: Boolean, default: false },
    prixAchat: Number,
    marge: Number,
    tva: Number,
  },
  { 
    timestamps: true,
    strict: false // ضرورية جداً لقبول الخصائص المتغيرة
  }
);

export const Product = models?.Product || model("Product", ProductSchema);