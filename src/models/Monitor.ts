import mongoose from "mongoose";

const MonitorSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  isRun: { type: Boolean, required: true },
});

export default mongoose.model("Monitor", MonitorSchema);
