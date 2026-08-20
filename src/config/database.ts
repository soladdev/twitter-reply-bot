import mongoose from "mongoose";
import { MONGO_URL } from "./config";

export async function connectDb(): Promise<void> {
  const connect = async (): Promise<void> => {
    try {
      if (!MONGO_URL) {
        console.log("No Mongo URL");
        return;
      }

      const connection = await mongoose.connect(MONGO_URL, {
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000,
      });
      console.log(`MONGODB CONNECTED : ${connection.connection.host}`);
    } catch (error) {
      console.log(`Error : ${(error as Error).message}`);
      setTimeout(connect, 1000);
    }
  };

  await connect();

  mongoose.connection.on("disconnected", () => {
    console.log("MONGODB DISCONNECTED");
    setTimeout(connect, 1000);
  });

  mongoose.connection.on("reconnected", () => {
    console.log("MONGODB RECONNECTED");
  });
}
