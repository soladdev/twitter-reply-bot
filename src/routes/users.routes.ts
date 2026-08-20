import { Router, Request, Response } from "express";
import SearchUsers from "../models/SearchUsers";
import { lookupUserByUsername } from "../services/twitter.service";

const router = Router();

router.get("/search-users", async (req: Request, res: Response) => {
  try {
    const { user_id } = req.query;
    const users = await SearchUsers.find({ enter_id: user_id });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

router.get("/add-users", async (req: Request, res: Response) => {
  try {
    const { user_id, username } = req.query;

    if (!user_id || !username) {
      res.status(400).json({ error: "user_id and username are required" });
      return;
    }

    const response = (await lookupUserByUsername(username as string)) as {
      data?: unknown;
    };

    if (!response.data) {
      res.status(404).json({ error: "invalid username" });
      return;
    }

    const existing = await SearchUsers.findOne({ username });
    if (existing) {
      res.status(409).json({ error: "duplicate user" });
      return;
    }

    const newUser = await SearchUsers.create({
      enter_id: user_id as string,
      username: username as string,
    });

    res.json(newUser);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

export default router;
