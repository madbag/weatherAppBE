import express from "express";
import dotenv from "dotenv";
import { OpenAI } from "openai";

dotenv.config();
const router = express.Router();

const client = new OpenAI({
    baseURL: "https://api.groq.com/openai/v1", // Groq OpenAI-compatible endpoint
    apiKey: process.env.GROQ_API_KEY,
});

const getChatResponse = async (req, res) => {
    const city = req.body.city;

    // build the user prompt
    const prompt = `Give the current weather forecast in celsius,
  and food suggestion for ${city} in gen z appropriate language (within 50 words, without hashtag). Do not use labels like "Current weather forecast:" or "Food suggestion:" — just write it as flowing text.`;

    try {
        const chatCompletion = await client.chat.completions.create({
            model: "llama-3.3-70b-versatile", // Groq free-tier model
            messages: [
                { role: "system", content: "You are a helpful assistant." },
                { role: "user", content: prompt },
            ],
            max_tokens: 150, // optional
        });
        const reply = chatCompletion.choices[0].message.content
            .replace(/#\w+/g, "")
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu, "")
            .replace(/^\s*(current weather forecast|food suggestion)\s*:\s*/gim, "")
            .replace(/\s{2,}/g, " ")
            .trim();
        res.status(200).send({ message: reply });
    } catch (error) {
        console.error("Groq Chat API Error:", error);
        res.status(500).send({ error: "Internal Server Error" });
    }
};

router.post("/", getChatResponse);

export default router;
