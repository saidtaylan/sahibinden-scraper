import { Schema, model } from "mongoose";

const vehicleQuerySchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    vehicle: String,
    count: Number,
  },
  {
    versionKey: false,
    timestamps: true,
  }
);
const platformCookieSchema = new Schema(
  {
    cookie: String,
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
    },
  },
  {
    versionKey: false,
    timestamps: true,
  }
);

export const vehicleQueryModel = model("VehicleQuery", vehicleQuerySchema);
export const platformCookieModel = model(
  "platformCookies",
  platformCookieSchema
);
