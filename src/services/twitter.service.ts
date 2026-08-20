import axios from "axios";
import Log from "../models/Log";
import { oauth } from "../lib/oauth";

interface TwitterSearchResponse {
  data?: Array<{ id: string; text: string }>;
  meta?: { result_count: number };
}

export async function getTweets(
  username: string,
  keyword: string,
  time: number,
): Promise<TwitterSearchResponse | null> {
  try {
    const query = keyword ? `${keyword} from:${username}` : `from:${username}`;
    const now = new Date();
    const threeMinutesAgo = new Date(now.getTime() - 3 * 60 * 1000);

    const newLog = new Log();
    newLog.fe_time = time / 1000 / 3600;
    newLog.be_time = threeMinutesAgo;
    await newLog.save();

    const response = await axios.get<TwitterSearchResponse>(
      "https://api.twitter.com/2/tweets/search/recent",
      {
        headers: {
          Authorization: `Bearer ${process.env.BEARER_TOKEN}`,
        },
        params: {
          query,
          max_results: 10,
          start_time: threeMinutesAgo.toISOString(),
        },
      },
    );

    return response.status === 200 ? response.data : null;
  } catch (error) {
    const err = error as { response?: { data: unknown } };
    console.error("Error fetching tweets:", err.response?.data ?? error);
    return null;
  }
}

export async function replyToTweet(
  tweetId: string,
  accessToken: string,
  accessTokenSecret: string,
  content: string,
): Promise<unknown | null> {
  try {
    const requestData = {
      url: "https://api.twitter.com/2/tweets",
      method: "POST" as const,
    };

    const response = await axios({
      url: requestData.url,
      method: requestData.method,
      data: {
        text: content,
        reply: { in_reply_to_tweet_id: tweetId },
      },
      headers: {
        "Content-Type": "application/json",
        ...oauth.toHeader(
          oauth.authorize(requestData, {
            key: accessToken,
            secret: accessTokenSecret,
          }),
        ),
      },
    });

    return response.status === 201 ? response.data : null;
  } catch (error) {
    const err = error as { response?: { data: unknown } };
    console.error("Error replying to tweet:", err.response?.data ?? error);
    return null;
  }
}

export async function lookupUserByUsername(username: string): Promise<unknown> {
  const requestData = {
    url: `https://api.x.com/2/users/by/username/${username}`,
    method: "GET" as const,
  };

  const response = await axios({
    url: requestData.url,
    method: requestData.method,
    headers: {
      "Content-Type": "application/json",
      ...oauth.toHeader(
        oauth.authorize(requestData, {
          key: process.env.ACCESS_TOKEN as string,
          secret: process.env.ACCESS_TOKEN_SECRET as string,
        }),
      ),
    },
  });

  return response.data;
}
