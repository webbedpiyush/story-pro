export type Role = "user" | "assistant";

export type PanelDraft = {
  title: string;
  narrativeText: string;
  visualMetaPrompt: string;
};

export type StoryScene = {
  id: string;
  title: string;
  narrativeText: string;
  visualMetaPrompt: string;
  imageUrl: string;
  order: number;
  parentId: string | null;
  position: {
    x: number;
    y: number;
  };
  isPrimary: boolean;
};

export type StoryEdge = {
  id: string;
  source: string;
  target: string;
  isPrimary: boolean;
};

export type DirectorMessage = {
  id: string;
  role: Role;
  content: string;
};
