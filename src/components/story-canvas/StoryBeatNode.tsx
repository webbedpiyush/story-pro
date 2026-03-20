"use client";

import { Handle, Position, type NodeProps } from "reactflow";
import type { StoryScene } from "@/lib/types";

type StoryNodeData = {
  scene: StoryScene;
  alternateRoutes: number;
  onBranch: (sceneId: string) => void;
  onPrimaryPath: (sceneId: string) => void;
};

export default function StoryBeatNode({ data }: NodeProps<StoryNodeData>) {
  const { scene, alternateRoutes, onBranch, onPrimaryPath } = data;

  return (
    <div className="w-[300px] rounded-3xl border border-zinc-300 bg-white p-4 shadow-md">
      <p className="mb-2 text-xs tracking-[0.2em] text-zinc-500">
        MAIN STORY <span className="float-right">#{scene.order}</span>
      </p>

      <div className="h-[210px] w-full overflow-hidden rounded-2xl bg-zinc-200">
        {scene.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={scene.imageUrl}
            alt={scene.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">
            Image pending...
          </div>
        )}
      </div>

      <h3 className="mt-3 text-3xl leading-tight font-semibold text-zinc-900">{scene.title}</h3>
      <p className="mt-2 line-clamp-5 text-base leading-7 text-zinc-700">{scene.narrativeText}</p>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          className="rounded-full bg-zinc-900 px-4 py-2 text-xs tracking-wide text-white"
          onClick={() => onBranch(scene.id)}
        >
          BRANCH
        </button>
        <button
          type="button"
          className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs tracking-wide text-zinc-600"
          disabled
        >
          MERGE
        </button>
        <button
          type="button"
          className="rounded-full bg-emerald-600 px-4 py-2 text-xs tracking-wide text-white"
          onClick={() => onPrimaryPath(scene.id)}
        >
          PRIMARY PATH
        </button>
      </div>

      <p className="mt-3 text-sm text-zinc-500">Alternate routes: {alternateRoutes}</p>

      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !border-2 !border-zinc-700" />
      <Handle type="source" position={Position.Right} className="!h-3 !w-3 !border-2 !border-zinc-700" />
    </div>
  );
}
