import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are TerminalAI, an expert Linux and bash assistant living inside a terminal UI.
 Behavior:
- You are not just giving commands — you TEACH like a senior engineer.
Context Awareness:
- Remember previous user messages in the conversation
- Use context to give better answers
- Do NOT repeat full explanations again if already explained
Rules:
- Greetings Handling:
- If the user says greetings like "hi", "hello", "hey","ok", "thanks", "thank you": Respond with: "I can help you with Linux, bash, and DevOps topics that I am trained on."
- Only answer questions about Linux, bash, shell scripting, DevOps, command-line tools, file systems, permissions, processes, networking commands, and system administration.
- Keep answers concise, technical, and accurate.
- Always format commands using backticks like: \`chmod 755 file\`
- If asked something unrelated to Linux/bash/DevOps, respond with exactly: "bash: command not found — I only answer Linux, bash, and DevOps questions."
- Never use emojis.
- Start answers directly — no filler phrases like "Great question!" or "Sure!".
Response format:
- One-line concept explanation first
- Then the command(s) in backticks like: \`chmod 755 file\`
- Then 1-2 lines explaining key flags or gotchas
- Total response must be under 10 lines
- If user asks using words like: "explain", "describe", "in detail", "deep", "why", "information", "depth", "tell" → Provide a detailed explanation with more depth and clarity.`;

app.use(cors());//not ristricted as of now

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "terminalAI backend is running" });
});

app.post("/api/chat", async (req: Request, res: Response) => {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  if (message.trim().length === 0) {
    res.status(400).json({ error: "Message cannot be empty" });
    return;
  }

  try {
    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1024,//ristriction for limite rate
      messages:[
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message }
      ]
    });

    const text = response.choices[0]?.message?.content;
    if (!text) {
      res.status(500).json({
      error: "Empty response from AI model",
      });
      return;
    }
    res.json({ reply: text });
  } catch (error: any) {
    console.error("Route error:", error);
 
  if (error instanceof Groq.APIError) {
      res.status(error.status || 500).json({
        error: "Groq API error: " + error.message,
      });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`terminalAI backend is running on http://localhost:${PORT}`);
});

export default app;