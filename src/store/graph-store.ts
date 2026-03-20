"use client";

import { create } from "zustand";
import type { DirectorMessage, PanelDraft, StoryEdge, StoryScene } from "@/lib/types";

const CARD_SPACING_X = 340;
const CARD_SPACING_Y = 520;

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

type GraphState = {
  storyIdea: string;
  selectedSceneId: string | null;
  scenes: StoryScene[];
  edges: StoryEdge[];
  messages: DirectorMessage[];
  isGenerating: boolean;
  setStoryIdea: (storyIdea: string) => void;
  setGenerating: (isGenerating: boolean) => void;
  setSelectedSceneId: (id: string | null) => void;
  addMessage: (message: Omit<DirectorMessage, "id">) => void;
  addGeneratedPanels: (panels: (PanelDraft & { imageUrl: string })[], parentId: string | null) => void;
  addManualBranch: (parentId: string) => void;
  setPrimaryPath: (sceneId: string) => void;
  getPathFromRoot: (sceneId: string | null) => StoryScene[];
  getAlternateRoutesCount: (sceneId: string) => number;
};

export const useGraphStore = create<GraphState>((set, get) => ({
  storyIdea: "",
  selectedSceneId: null,
  scenes: [],
  edges: [],
  messages: [],
  isGenerating: false,
  setStoryIdea: (storyIdea) => set({ storyIdea }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setSelectedSceneId: (id) => set({ selectedSceneId: id }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, { id: makeId("msg"), ...message }],
    })),
  addGeneratedPanels: (panels, parentId) =>
    set((state) => {
      const nextScenes = [...state.scenes];
      const nextEdges = [...state.edges];
      const parent = parentId ? state.scenes.find((scene) => scene.id === parentId) : null;
      const siblings = state.scenes.filter((scene) => scene.parentId === parentId);
      const startX = parent ? parent.position.x + CARD_SPACING_X : 120;
      const startY = parent
        ? parent.position.y + siblings.length * 60
        : 120 + siblings.length * (CARD_SPACING_Y / 2);

      panels.forEach((panel, index) => {
        const id = makeId("scene");
        const scene: StoryScene = {
          id,
          title: panel.title,
          narrativeText: panel.narrativeText,
          visualMetaPrompt: panel.visualMetaPrompt,
          imageUrl: panel.imageUrl,
          order: nextScenes.length + 1,
          parentId,
          position: {
            x: startX + index * CARD_SPACING_X,
            y: startY + (parent ? index * 30 : 0),
          },
          isPrimary: index === 0,
        };
        nextScenes.push(scene);

        if (parentId) {
          nextEdges.push({
            id: makeId("edge"),
            source: parentId,
            target: id,
            isPrimary: index === 0,
          });
        }
      });

      return {
        scenes: nextScenes,
        edges: nextEdges,
        selectedSceneId: nextScenes.at(-1)?.id ?? state.selectedSceneId,
      };
    }),
  addManualBranch: (parentId) =>
    set((state) => {
      const parent = state.scenes.find((scene) => scene.id === parentId);
      if (!parent) {
        return state;
      }

      const siblings = state.scenes.filter((scene) => scene.parentId === parentId);
      const newSceneId = makeId("scene");
      const scene: StoryScene = {
        id: newSceneId,
        title: "New Branch",
        narrativeText: "Use Director Chat to generate this branch.",
        visualMetaPrompt: "manga panel, branch placeholder",
        imageUrl: "",
        order: state.scenes.length + 1,
        parentId,
        position: {
          x: parent.position.x + CARD_SPACING_X,
          y: parent.position.y + 120 + siblings.length * 70,
        },
        isPrimary: false,
      };

      return {
        scenes: [...state.scenes, scene],
        edges: [
          ...state.edges,
          {
            id: makeId("edge"),
            source: parentId,
            target: newSceneId,
            isPrimary: false,
          },
        ],
        selectedSceneId: newSceneId,
      };
    }),
  setPrimaryPath: (sceneId) =>
    set((state) => {
      const targetScene = state.scenes.find((scene) => scene.id === sceneId);
      if (!targetScene || !targetScene.parentId) {
        return state;
      }

      return {
        scenes: state.scenes.map((scene) => {
          if (scene.parentId !== targetScene.parentId) {
            return scene;
          }
          return {
            ...scene,
            isPrimary: scene.id === sceneId,
          };
        }),
        edges: state.edges.map((edge) => {
          if (edge.source !== targetScene.parentId) {
            return edge;
          }
          return {
            ...edge,
            isPrimary: edge.target === sceneId,
          };
        }),
      };
    }),
  getPathFromRoot: (sceneId) => {
    if (!sceneId) {
      return [];
    }
    const scenes = get().scenes;
    const byId = new Map(scenes.map((scene) => [scene.id, scene]));
    const path: StoryScene[] = [];
    let cursor = byId.get(sceneId) ?? null;
    while (cursor) {
      path.unshift(cursor);
      cursor = cursor.parentId ? byId.get(cursor.parentId) ?? null : null;
    }
    return path;
  },
  getAlternateRoutesCount: (sceneId) => {
    const children = get().scenes.filter((scene) => scene.parentId === sceneId);
    return Math.max(children.length - 1, 0);
  },
}));
