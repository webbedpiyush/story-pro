import "dotenv/config";
import cors from "cors";
import express from "express";
import { google } from "@ai-sdk/google";
import { generateImage, generateText, Output } from "ai";
import { panelBatchSchema, panelSchema } from "./panel-schema.mjs";

const app = express();
const port = Number(process.env.BACKEND_PORT || 8787);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

app.use(
  cors({
    origin: frontendOrigin,
  }),
);
app.use(express.json({ limit: "2mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/v1/chat", async (req, res) => {
  try {
    const { storyIdea, userPrompt, pathContext } = req.body ?? {};
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GOOGLE_GENERATIVE_AI_API_KEY is missing in backend environment.",
      });
    }

    const pathSummary = Array.isArray(pathContext)
      ? pathContext
          .map((item, index) => `${index + 1}. ${item?.title ?? "Untitled"}: ${item?.text ?? ""}`)
          .join("\n")
      : "";

    const prompt = `
You are a manga story director. Generate exactly 3 next story panels.

Story idea:
${storyIdea || "No story idea supplied."}

Current path context:
${pathSummary || "No previous panels yet."}

User direction:
${userPrompt || ""}

Rules:
- Keep continuity with prior context.
- Keep each panel cinematic and progressive.
- Return JSON with exactly 3 panels.
- narrativeText should be 2-4 sentences.
- visualMetaPrompt should be optimized for image generation.
`;

    const result = await generateText({
      model: google("gemini-2.5-flash"),
      prompt,
      output: Output.object({
        schema: panelBatchSchema,
      }),
    });

    return res.json(result.output);
  } catch (error) {
    const details =
      error instanceof Error
        ? {
            message: error.message,
            name: error.name,
            stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
          }
        : { message: "Unknown chat generation error." };
    return res.status(500).json({
      error: "Could not generate story panels.",
      details,
    });
  }
});

app.post("/v1/generate-panels", async (req, res) => {
  try {
    const { panels } = req.body ?? {};
    const parsedPanels = Array.isArray(panels) ? panels.map((panel) => panelSchema.parse(panel)) : [];

    if (parsedPanels.length !== 3) {
      return res.status(400).json({
        error: "Expected exactly 3 panels in request body.",
      });
    }

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GOOGLE_GENERATIVE_AI_API_KEY is missing in backend environment.",
      });
    }

    const imageModel = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
    const results = await Promise.all(
      parsedPanels.map(async (panel) => {
        const imageResult = await generateImage({
          model: google.image(imageModel),
          prompt: panel.visualMetaPrompt,
          aspectRatio: "3:4",
        });

        const mime = imageResult.image.mediaType || "image/png";
        const imageUrl = `data:${mime};base64,${imageResult.image.base64}`;
        return {
          ...panel,
          imageUrl,
        };
      }),
    );

    return res.json({ panels: results });
  } catch (error) {
    const details =
      error instanceof Error
        ? {
            message: error.message,
            name: error.name,
            stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
          }
        : { message: "Unknown panel image generation error." };

    console.error("generate-panels backend route failed", details);

    return res.status(500).json({
      error: "Could not generate panel images.",
      details,
    });
  }
});

app.listen(port, () => {
  console.log(`story-pro backend listening on http://localhost:${port}`);
});
