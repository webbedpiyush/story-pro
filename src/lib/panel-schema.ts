import { z } from "zod";

export const panelSchema = z.object({
  title: z.string().min(3).max(80),
  narrativeText: z.string().min(20).max(600),
  visualMetaPrompt: z.string().min(10).max(600),
});

export const panelBatchSchema = z.object({
  panels: z.array(panelSchema).length(3),
});

export type PanelBatch = z.infer<typeof panelBatchSchema>;
