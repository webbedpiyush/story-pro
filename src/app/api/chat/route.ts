import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { NextResponse } from "next/server";
import { panelBatchSchema } from "@/lib/panel-schema";

type ChatPayload = {
  storyIdea: string;
  selectedSceneId: string | null;
  userPrompt: string;
  pathContext: Array<{
    title: string;
    text: string;
  }>;
};

function fallbackPanels(userPrompt: string, storyIdea: string) {
  const base = userPrompt || storyIdea || "The story begins.";
  return {
    panels: [
      {
        title: "Midnight Compilation",
        narrativeText: `The room hummed with machines as ${base}. A lone coder tracked strange behavior in the terminal.`,
        visualMetaPrompt:
          "anime manga panel, boy coding at midnight, glowing monitors, dramatic shadows, cinematic closeup, blue neon rim light",
      },
      {
        title: "The Ghost in the Code",
        narrativeText:
          "A sudden crimson traceback replaced the clean output. The script spoke back, not in errors but in intent.",
        visualMetaPrompt:
          "manga close-up eyes, red warning reflections on glasses, sweat, suspense, high contrast ink style",
      },
      {
        title: "Reality Overwritten",
        narrativeText:
          "Signals leaked into the room and every fan went silent for one impossible second, as if the world had paused to listen.",
        visualMetaPrompt:
          "anime scene, digital glitch storm in dorm room, chair tipping backward, red and cyan light trails, detailed manga rendering",
      },
    ],
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatPayload;
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(fallbackPanels(body.userPrompt, body.storyIdea));
    }

    const pathSummary = body.pathContext
      .map((item, index) => `${index + 1}. ${item.title}: ${item.text}`)
      .join("\n");

    const prompt = `
You are a manga story director. Generate exactly 3 next story panels.

Story idea:
${body.storyIdea || "No story idea supplied."}

Current path context:
${pathSummary || "No previous panels yet."}

User direction:
${body.userPrompt}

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

    return NextResponse.json(result.output);
  } catch {
    return NextResponse.json(
      {
        error: "Could not generate story panels.",
      },
      { status: 500 },
    );
  }
}
