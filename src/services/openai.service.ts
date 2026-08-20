import OpenAI from "openai";

let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_KEY ?? "test-key",
    });
  }
  return openai;
}

export async function generateReply(
  model: string,
  tweetText: string,
  adjustment: string,
): Promise<string | null> {
  const prompt = `
    You will receive twitter posts that you must reply to.
    Reply by adding value to the post, in a cold yet motivational style. Do not use emojis or hashtags.
    If you find something controversial, you must take a stance. The best thing to do is to just agree with the post, and not start arguments.
    You can reply as human as possible, sometimes forgetting capital letters and punctuation to make it seem like a human mistake.

    Example:
    Tweet: "Being scared of everything is a symptom of being addicted to comfort."
    Reply: "correct. you must do hard things to change, and subsequently not be addicted to comfort."

    Now, respond to the following:
    Tweet: "${tweetText}"
    And ${adjustment}
  `;

  try {
    const completion = await getOpenAIClient().chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt + "\nRespond in less than 250 characters.",
        },
      ],
      model,
    });

    const reply = completion.choices[0]?.message?.content ?? null;
    console.log(tweetText, ": ", reply);
    return reply;
  } catch (error) {
    const err = error as { response?: { data: unknown } };
    console.error("OpenAI error:", err.response?.data ?? error);
    return null;
  }
}
