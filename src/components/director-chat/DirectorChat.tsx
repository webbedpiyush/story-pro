"use client";

import { FormEvent, useState } from "react";
import { useGraphStore } from "@/store/graph-store";
import type { PanelDraft } from "@/lib/types";

type ChatApiResponse = {
  panels: PanelDraft[];
};

type ImageApiResponse = {
  panels: (PanelDraft & { imageUrl: string })[];
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8787";

function getErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") {
    return fallback;
  }
  const maybeError = (payload as { error?: unknown }).error;
  const maybeDetails = (payload as { details?: { message?: unknown } }).details?.message;
  if (typeof maybeDetails === "string" && maybeDetails.length > 0) {
    return maybeDetails;
  }
  if (typeof maybeError === "string" && maybeError.length > 0) {
    return maybeError;
  }
  return fallback;
}

export default function DirectorChat() {
  const storyIdea = useGraphStore((state) => state.storyIdea);
  const setStoryIdea = useGraphStore((state) => state.setStoryIdea);
  const selectedSceneId = useGraphStore((state) => state.selectedSceneId);
  const scenes = useGraphStore((state) => state.scenes);
  const messages = useGraphStore((state) => state.messages);
  const addMessage = useGraphStore((state) => state.addMessage);
  const addGeneratedPanels = useGraphStore((state) => state.addGeneratedPanels);
  const setGenerating = useGraphStore((state) => state.setGenerating);
  const isGenerating = useGraphStore((state) => state.isGenerating);
  const getPathFromRoot = useGraphStore((state) => state.getPathFromRoot);

  const [prompt, setPrompt] = useState("");

  async function runGeneration(userPrompt: string, parentId: string | null) {
    setGenerating(true);
    addMessage({ role: "user", content: userPrompt });
    const selectedPath = getPathFromRoot(parentId);

    try {
      const chatResponse = await fetch(`${apiBaseUrl}/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          storyIdea,
          selectedSceneId: parentId,
          userPrompt,
          pathContext: selectedPath.map((scene) => ({
            title: scene.title,
            text: scene.narrativeText,
          })),
        }),
      });

      if (!chatResponse.ok) {
        const errorJson = (await chatResponse.json().catch(() => null)) as unknown;
        throw new Error(getErrorMessage(errorJson, "Failed to generate panels."));
      }

      const chatJson = (await chatResponse.json()) as ChatApiResponse;
      const imageResponse = await fetch(`${apiBaseUrl}/v1/generate-panels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          panels: chatJson.panels,
        }),
      });

      if (!imageResponse.ok) {
        const errorJson = (await imageResponse.json().catch(() => null)) as unknown;
        throw new Error(getErrorMessage(errorJson, "Failed to generate images."));
      }

      const imageJson = (await imageResponse.json()) as ImageApiResponse;
      addGeneratedPanels(imageJson.panels, parentId);
      addMessage({
        role: "assistant",
        content: `Generated ${imageJson.panels.length} new panels.`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Generation failed.";
      addMessage({
        role: "assistant",
        content: `Error: ${message}`,
      });
    } finally {
      setGenerating(false);
    }
  }

  async function onGenerateOpeningBeat() {
    if (!storyIdea.trim() || isGenerating) {
      return;
    }
    await runGeneration(`Start story: ${storyIdea}`, null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim() || isGenerating) {
      return;
    }
    const parentId = selectedSceneId ?? scenes.at(-1)?.id ?? null;
    await runGeneration(prompt, parentId);
    setPrompt("");
  }

  return (
    <aside className="flex h-full w-[370px] shrink-0 flex-col border-r border-zinc-300 bg-[#f8f6ee] p-4">
      <p className="text-xs tracking-[0.3em] text-orange-600">MANGAFORGE</p>
      <h1 className="text-5xl leading-tight font-semibold text-zinc-900">Director Chat</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Interactive mode: each chat turn generates the next 3 panels.
      </p>

      <div className="mt-5 rounded-xl border border-zinc-300 bg-white p-3">
        <p className="text-xs tracking-[0.2em] text-zinc-500">STORY IDEA</p>
        <textarea
          value={storyIdea}
          onChange={(event) => setStoryIdea(event.target.value)}
          placeholder="A simple nerd, living in his DORM coding things"
          className="mt-2 h-24 w-full resize-none rounded-lg border border-zinc-200 p-2 text-sm outline-none focus:border-zinc-400"
        />
        <button
          type="button"
          onClick={onGenerateOpeningBeat}
          disabled={isGenerating}
          className="mt-3 w-full rounded-full bg-zinc-900 py-2 text-xs tracking-[0.15em] text-white disabled:opacity-50"
        >
          {isGenerating && scenes.length === 0 ? "GENERATING..." : "GENERATE OPENING BEAT"}
        </button>
      </div>

      <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-zinc-300 bg-white p-3">
        <p className="text-xs tracking-[0.2em] text-zinc-500">STORY DIRECTION CHAT</p>
        <div className="mt-3 space-y-3">
          {messages.length === 0 && (
            <p className="rounded-xl bg-zinc-100 p-2 text-sm text-zinc-600">
              Describe your story, then generate. Continue by chatting to create the next 3 panels each turn.
            </p>
          )}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`rounded-xl p-2 text-sm ${
                message.role === "user"
                  ? "ml-6 bg-rose-100 text-zinc-800"
                  : "mr-6 bg-zinc-100 text-zinc-700"
              }`}
            >
              {message.content}
            </div>
          ))}
          {isGenerating && (
            <p className="rounded-xl bg-zinc-100 p-2 text-sm text-zinc-600">
              Generating next beat (3 panels)...
            </p>
          )}
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-3 flex items-center gap-2">
        <input
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          disabled={isGenerating}
          placeholder={selectedSceneId ? "Continue from selected panel..." : "He then..."}
          className="h-11 w-full rounded-full border border-zinc-300 bg-white px-4 text-sm outline-none focus:border-zinc-400"
        />
        <button
          type="submit"
          disabled={isGenerating}
          className="rounded-full bg-zinc-900 px-4 py-2 text-xs tracking-[0.12em] text-white disabled:opacity-50"
        >
          SEND
        </button>
      </form>
    </aside>
  );
}
