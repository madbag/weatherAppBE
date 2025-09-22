import dotenv from "dotenv";
import { OpenAI } from "openai";

dotenv.config();

const client = new OpenAI({
  baseURL: "https://router.huggingface.co/v1", // Hugging Face OpenAI-compatible endpoint
  apiKey: process.env.OPENAI_API_KEY, // make sure this is set in .env
});

export const getChatResponse = async (req, res) => {
  const city = req.body.city;

  // build the user prompt
  const prompt = `Give the current weather forecast in celsius,
  and food suggestion for ${city} in gen z appropriate language (within 50 words, without hashtag).`;

  try {
    const chatCompletion = await client.chat.completions.create({
      model: "mistralai/Mistral-7B-Instruct-v0.2:featherless-ai", // available Hugging Face model
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: prompt },
      ],
      max_tokens: 150, // optional
    });

    const reply = chatCompletion.choices[0].message.content;

    res.status(200).send({ message: reply });
  } catch (error) {
    console.error("Hugging Face Chat API Error:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};
