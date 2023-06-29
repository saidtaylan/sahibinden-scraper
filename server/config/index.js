import { connectDB } from "./db.js";

export const config = async () => {
  (await import("dotenv")).config();
  await connectDB();
};
