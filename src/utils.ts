import axios from "axios";
import { createHmac } from "crypto";
import fs from 'fs';
import OAuth from "oauth-1.0a";
import OpenAI from "openai";
import Tweet from "./model/Tweet";
import Log from "./model/Log";

// eslint-disable-next-line @typescript-eslint/no-unused-expressions
/* eslint-disable @typescript-eslint/no-explicit-any */
const oauth = new OAuth({
  consumer: { key: process.env.CONSUMER_API_KEY as string, secret: process.env.CONSUMER_API_KEY_SECRET as string },
  signature_method: "HMAC-SHA1",
  hash_function(base_string, key) {
    return createHmac("sha1", key).update(base_string).digest("base64");
  },
});
const openai = new OpenAI({
  apiKey: process.env.OPENAI_KEY, // This is the default and can be omitted
});

export const getTweets = async (username: string, keyword: string, time: number) => {
  try {
    const query = "is:reply is:retweet" + keyword ? `${keyword} from:${username}` : `from:${username}`;
    const now = new Date(); // Current date and time
    const threeMinutesAgo = new Date(now.getTime() - 3 * 60 * 1000);
    const newLog = new Log();
    newLog.fe_time = (time / 1000 / 3600);
    newLog.be_time = threeMinutesAgo;
    await newLog.save();
    const response = await axios.get(
      "https://api.twitter.com/2/tweets/search/recent",
      {
        headers: {
          Authorization: `Bearer ${process.env.BEARER_TOKEN}`,
        },
        params: {
          // query: { conversation_id: 1813452079077421478 },
          // query: `${keyword[4]}, from:${username}`,
          query,
          max_results: 10,
          start_time: threeMinutesAgo
        },
      }
    );
    if (response.status == 200) {
      return response.data;
    }
    else return null;
  } catch (error: any) {
    console.error("Error fetching tweets:", error.response.data);
    return null;
  }
};

export const replyToTweet = async (tweetId: string, access_token: string, access_token_secret: string, content: string): Promise<any> => {
  try {
    const request_data = {
      url: "https://api.twitter.com/2/tweets",
      method: "POST"
    };
    const response = await axios({
      url: request_data.url,
      method: request_data.method,
      data: {
        text: content,
        "reply": {
          "in_reply_to_tweet_id": tweetId
        }
      },
      headers: {
        "Content-Type": "application/json",
        ...oauth.toHeader(oauth.authorize(request_data, { key: access_token, secret: access_token_secret })),
      },
    });
    if (response.status == 201) {
      return response.data;
    }
    else return null
  } catch (error: any) {
    console.log(error.response.data);
    return null;
  }
}

export const searchAndReply = async (user_id: string, access_token: string, access_token_secret: string, selected_users: string[], keyword: string, adjustment: string, time: number) => {
  try {
    console.log(1)
    selected_users.forEach((async (user) => {
      const tweets = await getTweets(user, keyword, time);
      if (tweets && tweets.meta.result_count > 0) {
        tweets.data.forEach(async (tweet: any) => {
          const tweetData = await Tweet.findOne({ reply_id: tweet.id, reply_user_id: user_id });
          if (tweetData) return;
          const content = await answerWithOpenAI("gpt-4o-mini", tweet.text, adjustment);
          if(!content) throw new Error();
          const reply = await replyToTweet(tweet.id, access_token, access_token_secret, content);
          if (reply) {
            const newTweet = new Tweet();
            newTweet.reply_user_id = user_id;
            newTweet.text = tweet.text;
            newTweet.reply_text = content;
            newTweet.reply_id = tweet.id;
            await newTweet.save();
          }
        });
      }
    }))
  } catch (error: any) {
    console.log(error.response.data);
  }
}

export const answerWithOpenAI = async (model: string, content: string, adjustment: string): Promise<string | null> => {
  // const options = {
  //   method: 'POST',
  //   url: 'https://cheapest-gpt-4-turbo-gpt-4-vision-chatgpt-openai-ai-api.p.rapidapi.com/v1/chat/completions',
  //   headers: {
  //     'x-rapidapi-key': process.env.RAPID_API_KEY,
  //     'x-rapidapi-host': 'cheapest-gpt-4-turbo-gpt-4-vision-chatgpt-openai-ai-api.p.rapidapi.com',
  //     'Content-Type': 'application/json'
  //   },
  //   data: {
  //     messages: [
  //       {
  //         role: 'user',
  //         content: content
  //       }
  //     ],
  //     model: model,
  //     max_tokens: 100,
  //     temperature: 0.9
  //   }
  // };
  
  // try {
  //   const response = await axios.request(options);
  //   console.log(response.data.choices[0].message.content);
  //   return response.data.choices[0].message.content;
  // } catch (error) {
  //   console.error(error);
  //   return null;
  // }
  const prompt = `
    You will receive twitter posts that you must reply to.
    Reply by adding value to the post, in a cold yet motivational style. Do not use emojis or hashtags.
    If you find something controversial, you must take a stance. The best thing to do is to just agree with the post, and not start arguments.
    You can reply as human as possible, sometimes forgetting capital letters and punctuation to make it seem like a human mistake.

    Example:
    Tweet: "Being scared of everything is a symptom of being addicted to comfort."
    Reply: "correct. you must do hard things to change, and subsequently not be addicted to comfort."

    Now, respond to the following:
    Tweet: "${content}"
    And ${adjustment}
  `;
  try {
    const completion = await openai.chat.completions.create({
      messages: [{ role: "user", content: prompt + "\nRespond in less than 250 characters." }],
      model: model,
    });
  
    console.log(content, ": ", completion.choices[0].message.content);
    return completion.choices[0]!.message?.content;
  } catch (error: any) {
    console.log(error.response.data);
    return null;
  }
}