import request from "request";
import { parseOAuthBody } from "../lib/parse-oauth-body";

function oauthPost(options: request.Options): Promise<string> {
  return new Promise((resolve, reject) => {
    request.post(options, (err, _res, body) => {
      if (err) reject(err);
      else resolve(body);
    });
  });
}

export async function getRequestToken(): Promise<Record<string, string>> {
  const body = await oauthPost({
    url: "https://api.twitter.com/oauth/request_token",
    oauth: {
      consumer_key: process.env.CONSUMER_API_KEY,
      consumer_secret: process.env.CONSUMER_API_KEY_SECRET,
    },
  });
  return parseOAuthBody(body);
}

export async function getAccessToken(
  oauthToken: string,
  verifier: string,
): Promise<Record<string, string>> {
  const body = await oauthPost({
    url: "https://api.twitter.com/oauth/access_token",
    oauth: {
      consumer_key: process.env.CONSUMER_API_KEY,
      consumer_secret: process.env.CONSUMER_API_KEY_SECRET,
      token: oauthToken,
      verifier,
    },
  });
  return parseOAuthBody(body);
}
