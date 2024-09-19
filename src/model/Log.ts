import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
	fe_time: { type: Number, required: true },
	be_time: { type: Date, required: true },
});

const Log = mongoose.model("Log", LogSchema);

export default Log;
