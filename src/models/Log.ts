import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
  fe_time: { type: Number, required: true },
  be_time: { type: Date, required: true },
});

export default mongoose.model("Log", LogSchema);
