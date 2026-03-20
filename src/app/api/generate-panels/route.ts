import { google } from "@ai-sdk/google";
import { generateImage } from "ai";
import { NextResponse } from "next/server";
import { panelSchema } from "@/lib/panel-schema";

type ImagePayload = {
  panels: Array<{
    title: string;
    narrativeText: string;
    visualMetaPrompt: string;
  }>;
};

function makeSvgDataUrl(title: string) {
  const safeTitle = title.replace(/[<>&]/g, "").slice(0, 40);
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="768" height="1024">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1f2937"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <text x="50%" y="50%" fill="#ffffff" font-size="46" font-family="Arial" text-anchor="middle">${safeTitle}</text>
</svg>
`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ImagePayload;
    const parsed = body.panels.map((panel) => panelSchema.parse(panel));
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        panels: parsed.map((panel) => ({
          ...panel,
          imageUrl: makeSvgDataUrl(panel.title),
        })),
      });
    }

    const imageModel = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
    const results = await Promise.all(
      parsed.map(async (panel) => {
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

    return NextResponse.json({
      panels: results,
    });
  } catch {
    return NextResponse.json(
      {
        error: "Could not generate panel images.",
      },
      { status: 500 },
    );
  }
}
