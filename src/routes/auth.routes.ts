import { Router, Request, Response } from "express";
import User from "../models/User";
import {
  getAccessToken,
  getRequestToken,
} from "../services/twitter-auth.service";

const router = Router();

router.post(
  "/v1/auth/twitter/reverse",
  async (_req: Request, res: Response) => {
    try {
      const tokens = await getRequestToken();
      res.json(tokens);
    } catch (error) {
      console.error("Twitter request token error:", error);
      res.status(500).json({ message: (error as Error).message });
    }
  },
);

router.post("/v1/auth/twitter", async (req: Request, res: Response) => {
  try {
    const oauthToken = req.query.oauth_token as string;
    const verifier = req.query.oauth_verifier as string;

    const parsedBody = await getAccessToken(oauthToken, verifier);

    const user = await User.create({
      user_id: parsedBody.user_id,
      access_token: parsedBody.oauth_token,
      access_token_secret: parsedBody.oauth_token_secret,
    });

    res.json({
      user_id: user.user_id,
      access_token: user.access_token,
      access_token_secret: user.access_token_secret,
    });
  } catch (error) {
    console.error("Twitter access token error:", error);
    res.status(500).json({ message: (error as Error).message });
  }
});

export default router;
