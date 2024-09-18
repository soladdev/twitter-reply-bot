import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
	fe_time: { type: String, required: true },
	be_time: { type: String, required: true },
});

const Log = mongoose.model("Log", LogSchema);

export default Log;
