import { Router, Request, Response } from "express";
import Tweet from "../models/Tweet";
import {
  isMonitorRunning,
  startMonitor,
  stopMonitor,
} from "../services/bot.service";

const router = Router();

router.get("/tweets", async (_req: Request, res: Response) => {
  try {
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const tweets = await Tweet.find({ actived_at: { $gte: currentDate } });
    res.json({ count: tweets.length });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

router.post("/start", async (req: Request, res: Response) => {
  try {
    const {
      user_id,
      access_token,
      access_token_secret,
      selected_users,
      keyword,
      adjustment,
      time,
    } = req.body;

    const beTime = new Date();
    const feTime = new Date(time);
    const differenceTime = beTime.getTime() - feTime.getTime();

    startMonitor(
      user_id,
      access_token,
      access_token_secret,
      selected_users,
      keyword,
      adjustment,
      differenceTime,
    );

    res.json({ message: "Server is started!" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

router.get("/stop", (_req: Request, res: Response) => {
  try {
    const stopped = stopMonitor();
    if (!stopped) {
      res.status(404).json({ message: "No monitor is running" });
      return;
    }
    res.json({ message: "success" });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

router.get("/status", (_req: Request, res: Response) => {
  res.json({ running: isMonitorRunning() });
});

export default router;
