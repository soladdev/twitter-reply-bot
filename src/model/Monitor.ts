import mongoose from "mongoose";

const MonitorSchema = new mongoose.Schema({
	user_id: { type: String, required: true },
	isRun: { type: Boolean, required: true },
});

const Monitor = mongoose.model("Monitor", MonitorSchema);

export default Monitor;
