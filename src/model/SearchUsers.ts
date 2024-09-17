import mongoose from "mongoose";

const SearchUsersSchema = new mongoose.Schema({
	username: { type: String, required: true },
	actived_at: { type: Date, required: true, default: Date.now() },
});

const SearchUsers = mongoose.model("SearchUsers", SearchUsersSchema);

export default SearchUsers;
