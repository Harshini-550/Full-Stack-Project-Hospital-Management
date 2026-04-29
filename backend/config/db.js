import mongoose from "mongoose";

export const connectDB = async () => {
  mongoose.set("strictQuery", true);
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/advanced_hms";
  const connection = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${connection.connection.host}`);
};
