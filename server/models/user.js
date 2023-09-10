import { Schema, model } from "mongoose";

const schema = new Schema(
  {
    email: String,
    password: String,
    name: String,
    lastname: String,
  },
  {
    versionKey: false,
  }
);

export const userModel = model("User", schema);
