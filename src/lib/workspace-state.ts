/**
 * Local workspace scaffold state.
 *
 * This is the shape the workspace surface renders. It is intentionally the
 * ONLY place content lives so it can be swapped for real user state later
 * without touching a single component.
 */

export type MissionState = {
  track: string;
  title: string;
  estimateMinutes: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  step: number;
  totalSteps: number;
  to: string;
};

export type LabState = {
  id: string;
  title: string;
  status: "done" | "active" | "queued";
};

export type GraphNode = {
  id: string;
  label: string;
  state: "done" | "active" | "locked";
};

export type ResearchItem = {
  id: string;
  title: string;
  source: string;
  meta: string;
};

export type TerminalChallenge = {
  prompt: string;
  command: string;
  objective: string;
};

export const currentMission: MissionState = {
  track: "Inference Engineering",
  title: "Deploy your first LLM",
  estimateMinutes: 18,
  difficulty: 3,
  step: 4,
  totalSteps: 9,
  to: "/lessons",
};

export const recentLabs: LabState[] = [
  { id: "kv-cache", title: "KV Cache", status: "done" },
  { id: "continuous-batching", title: "Continuous Batching", status: "done" },
  { id: "flash-attention", title: "Flash Attention", status: "active" },
  { id: "paged-attention", title: "Paged Attention", status: "queued" },
];

export const engineeringGraph: GraphNode[] = [
  { id: "inference", label: "Inference Engineering", state: "active" },
  { id: "serving", label: "Serving", state: "locked" },
  { id: "optimization", label: "Optimization", state: "locked" },
  { id: "production", label: "Production", state: "locked" },
  { id: "distributed", label: "Distributed Systems", state: "locked" },
];

export const researchFeed: ResearchItem[] = [
  {
    id: "speculative-decoding",
    title: "Speculative decoding in production serving stacks",
    source: "arXiv",
    meta: "12 min read · systems",
  },
  {
    id: "vllm-scheduler",
    title: "How the vLLM scheduler decides what runs next",
    source: "Engineering note",
    meta: "8 min read · internals",
  },
  {
    id: "quantization",
    title: "INT8 vs FP8: what actually breaks at scale",
    source: "Field report",
    meta: "10 min read · optimization",
  },
];

export const terminalChallenge: TerminalChallenge = {
  prompt: "oeh@workspace",
  command: "oeh bench --model llama-3-8b --batch 32",
  objective: "Measure tokens/sec and explain why batch 32 beats batch 1.",
};
