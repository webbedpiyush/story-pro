"use client";

import { useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  MarkerType,
  type Edge,
  type Node,
  type NodeTypes,
} from "reactflow";
import "reactflow/dist/style.css";
import StoryBeatNode from "@/components/story-canvas/StoryBeatNode";
import { useGraphStore } from "@/store/graph-store";

const nodeTypes: NodeTypes = {
  storyBeat: StoryBeatNode,
};

export default function StoryCanvas() {
  const scenes = useGraphStore((state) => state.scenes);
  const edges = useGraphStore((state) => state.edges);
  const selectedSceneId = useGraphStore((state) => state.selectedSceneId);
  const setSelectedSceneId = useGraphStore((state) => state.setSelectedSceneId);
  const addManualBranch = useGraphStore((state) => state.addManualBranch);
  const setPrimaryPath = useGraphStore((state) => state.setPrimaryPath);
  const getAlternateRoutesCount = useGraphStore((state) => state.getAlternateRoutesCount);

  const flowNodes = useMemo<Node[]>(
    () =>
      scenes.map((scene) => ({
        id: scene.id,
        type: "storyBeat",
        position: scene.position,
        data: {
          scene,
          alternateRoutes: getAlternateRoutesCount(scene.id),
          onBranch: addManualBranch,
          onPrimaryPath: setPrimaryPath,
        },
      })),
    [addManualBranch, getAlternateRoutesCount, scenes, setPrimaryPath],
  );

  const flowEdges = useMemo<Edge[]>(
    () =>
      edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        style: {
          strokeWidth: edge.isPrimary ? 2.5 : 1.5,
          stroke: edge.isPrimary ? "#111827" : "#6b7280",
          strokeDasharray: edge.isPrimary ? "0" : "5 5",
        },
      })),
    [edges],
  );

  return (
    <section className="relative h-full rounded-l-2xl border-l border-zinc-300 bg-[#f4f1e7]">
      <div className="flex items-center justify-between border-b border-zinc-300 px-6 py-4">
        <div>
          <h2 className="text-4xl font-semibold text-zinc-900">Story Canvas</h2>
          <p className="text-sm text-zinc-600">
            Panels stream in as they are generated. Branch from any panel to diverge the storyline.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-zinc-600">
          <span>Panels: {scenes.length}</span>
          <span>Branch panels: {scenes.filter((scene) => !scene.isPrimary).length}</span>
        </div>
      </div>
      <div className="h-[calc(100%-89px)]">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          onNodeClick={(_, node) => setSelectedSceneId(node.id)}
          fitView
          nodeTypes={nodeTypes}
        >
          <Background color="#d4d4d8" gap={28} />
          <MiniMap nodeColor={(node) => (node.id === selectedSceneId ? "#16a34a" : "#111827")} />
          <Controls />
        </ReactFlow>
      </div>
    </section>
  );
}
