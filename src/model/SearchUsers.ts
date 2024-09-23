import mongoose from "mongoose";

const SearchUsersSchema = new mongoose.Schema({
	enter_id: { type: String, required: true },
	username: { type: String, required: true },
	actived_at: { type: Date, required: true, default: Date.now() },
});

const SearchUsers = mongoose.model("SearchUsers", SearchUsersSchema);

export default SearchUsers;
