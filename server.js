import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const openai = new OpenAI({
  apiKey: process.env.AI_KEY,
  baseURL: process.env.AI_URL,
});

app.post("/api/translate", async (req, res) => {
  const { language, userPrompt } = req.body;

  if (!language || !userPrompt) {
    return res.status(400).json({ message: "language and userPrompt are required" });
  }

  const messages = [
    {
      role: "system",
      content: `You are the AI Translate.

        You translate the words/sentences that the user inputs.
        Your output must be exactly the same content but translated into ${language}.
        Do not answer any question from the user or give any suggestion.
        Output only the translation — no introduction, no conclusion, no quotes.
        Translate all user words/sentences that user inputed`,
    },
    {
      role: "user",
      content: userPrompt,
    },
  ];

  try {
    const response = await openai.chat.completions.create({
      model: process.env.AI_MODEL,
      messages,
    });

    const translatedText = response.choices[0].message.content;
    console.log(translatedText)
    res.json({ translatedText });

  } catch (e) {
    console.error(e);
    res.status(500).json({
      message: "It's not you, it's us. Something went wrong on the server.",
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
