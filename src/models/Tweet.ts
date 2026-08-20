import mongoose from "mongoose";

const TweetSchema = new mongoose.Schema({
  reply_id: { type: String, required: true },
  reply_user_id: { type: String, required: true },
  text: { type: String, required: true },
  reply_text: { type: String, required: true },
  actived_at: { type: Date, required: true, default: Date.now },
});

export default mongoose.model("Tweet", TweetSchema);
