import { CronJob } from "cron";
import { CRON_INTERVAL_MINUTES } from "../constants";
import Tweet from "../models/Tweet";
import { generateReply } from "./openai.service";
import { getTweets, replyToTweet } from "./twitter.service";

let monitorJob: CronJob | null = null;

export async function searchAndReply(
  userId: string,
  accessToken: string,
  accessTokenSecret: string,
  selectedUsers: string[],
  keyword: string,
  adjustment: string,
  time: number,
): Promise<void> {
  for (const username of selectedUsers) {
    const tweets = await getTweets(username, keyword, time);
    if (!tweets?.meta?.result_count || !tweets.data?.length) continue;

    for (const tweet of tweets.data) {
      const existing = await Tweet.findOne({
        reply_id: tweet.id,
        reply_user_id: userId,
      });
      if (existing) continue;

      const content = await generateReply(
        "gpt-4o-mini",
        tweet.text,
        adjustment,
      );
      if (!content) continue;

      const reply = await replyToTweet(
        tweet.id,
        accessToken,
        accessTokenSecret,
        content,
      );
      if (!reply) continue;

      await Tweet.create({
        reply_user_id: userId,
        text: tweet.text,
        reply_text: content,
        reply_id: tweet.id,
      });
    }
  }
}

export function startMonitor(
  userId: string,
  accessToken: string,
  accessTokenSecret: string,
  selectedUsers: string[],
  keyword: string,
  adjustment: string,
  timeOffsetMs: number,
): void {
  stopMonitor();

  monitorJob = new CronJob(`*/${CRON_INTERVAL_MINUTES} * * * *`, async () => {
    await searchAndReply(
      userId,
      accessToken,
      accessTokenSecret,
      selectedUsers,
      keyword,
      adjustment,
      timeOffsetMs,
    );
  });

  monitorJob.start();
}

export function stopMonitor(): boolean {
  if (!monitorJob) return false;
  monitorJob.stop();
  monitorJob = null;
  return true;
}

export function isMonitorRunning(): boolean {
  return monitorJob !== null;
}
