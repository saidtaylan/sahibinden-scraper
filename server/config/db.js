import { connect } from "mongoose";

export const connectDB = async () => {
  try {
    await connect(process.env.DB_URI);
    console.log("db connected successfully");
  } catch (error) {
    console.error(error);
  }
};
