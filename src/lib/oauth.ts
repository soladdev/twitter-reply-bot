import { createHmac } from "crypto";
import OAuth from "oauth-1.0a";

export const oauth = new OAuth({
  consumer: {
    key: process.env.CONSUMER_API_KEY as string,
    secret: process.env.CONSUMER_API_KEY_SECRET as string,
  },
  signature_method: "HMAC-SHA1",
  hash_function(base_string, key) {
    return createHmac("sha1", key).update(base_string).digest("base64");
  },
});
