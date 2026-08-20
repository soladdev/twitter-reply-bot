import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  access_token: { type: String, required: true },
  access_token_secret: { type: String, required: true },
  actived_at: { type: Date, required: true, default: Date.now },
});

export default mongoose.model("User", UserSchema);
