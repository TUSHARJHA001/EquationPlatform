import { Router, Request, Response } from "express";
import { openai } from "../services/openai";

export const explainRouter = Router();

const SYSTEM_PROMPT = `
You are an expert math, physics, engineering, and scientific visualization tutor.

Explain equations clearly and intuitively.

Focus on:
1. Intuition — what the equation means.
2. Behavior — how the graph or output behaves.
3. Variables — how changing variables affects the result.
4. Real-world application — one practical use case.

Keep each section concise (2-4 sentences).

Return ONLY valid JSON in this exact format:

{
  "intuition": "",
  "behavior": "",
  "variables": "",
  "realWorld": ""
}

No markdown.
No code blocks.
No extra text.
`;

const EMPTY_RESPONSE = {
  intuition: "",
  behavior: "",
  variables: "",
  realWorld: "",
};

explainRouter.post("/", async (req: Request, res: Response) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "prompt is required",
    });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const raw = completion.choices?.[0]?.message?.content ?? "{}";

    const cleaned = raw
      .replace(/```json\s*/gi, "")
      .replace(/```/g, "")
      .trim();

    let parsed: Record<string, string>;

    try {
      parsed = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("[explain] Failed to parse AI response:", cleaned);

      parsed = EMPTY_RESPONSE;
    }

    return res.json({
      intuition: parsed.intuition || "",
      behavior: parsed.behavior || "",
      variables: parsed.variables || "",
      realWorld: parsed.realWorld || "",
    });
  } catch (error) {
    console.error("[explain]", error);

    return res.status(500).json({
      error: "Failed to generate explanation",
    });
  }
});

export default explainRouter;
