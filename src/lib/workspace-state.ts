/**
 * Local workspace scaffold state.
 *
 * This is the shape the workspace surface renders. It is intentionally the
 * ONLY place content lives so it can be swapped for real user state later
 * without touching a single component.
 */

export type MissionRequirement = "gpu" | "cli" | "project";

export type MissionState = {
  track: string;
  title: string;
  objective: string;
  estimateMinutes: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  step: number;
  totalSteps: number;
  chapter: string;
  lesson: string;
  labsCompleted: number;
  labsTotal: number;
  prerequisitesComplete: boolean;
  requires: MissionRequirement[];
  pipeline: string[];
  to: string;
};

export type QuickAction = {
  id: string;
  title: string;
  description: string;
  shortcut: string;
  to?: string;
  action?: "terminal";
};

export type LabState = {
  id: string;
  title: string;
  status: "done" | "active" | "queued" | "failed";
  time: string;
};

export type GraphNode = {
  id: string;
  label: string;
  state: "done" | "active" | "locked";
  hint: string;
};

export type ResearchItem = {
  id: string;
  title: string;
  source: "NVIDIA" | "Meta" | "arXiv" | "vLLM" | "Baseten";
  date: string;
  readMinutes: number;
  importance: "high" | "medium" | "low";
  tag: "Research" | "Engineering" | "Optimization" | "GPU" | "Serving";
};

export type TerminalChallengeState = {
  prompt: string;
  command: string;
  title: string;
  objective: string;
  expected: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimateMinutes: number;
};

export type ProjectState = {
  id: string;
  title: string;
  summary: string;
  completion: number;
  lastEdited: string;
  remaining: string;
};

export type StatState = {
  id: string;
  label: string;
  value: string;
};

export const currentMission: MissionState = {
  track: "Inference Engineering",
  title: "Deploy your First LLM",
  objective: "Serve a quantized 8B model behind a batching HTTP endpoint.",
  estimateMinutes: 18,
  difficulty: 3,
  step: 4,
  totalSteps: 9,
  chapter: "Chapter 2 — Serving basics",
  lesson: "Lesson 4 — Batching the request queue",
  labsCompleted: 2,
  labsTotal: 5,
  prerequisitesComplete: true,
  requires: ["gpu", "cli", "project"],
  pipeline: ["Model", "Tokenizer", "KV Cache", "GPU", "Response"],
  to: "/lessons",
};

export const quickActions: QuickAction[] = [
  {
    id: "lesson",
    title: "Open Lesson",
    description: "Batching the request queue",
    shortcut: "L",
    to: "/lessons",
  },
  {
    id: "lab",
    title: "Resume Lab",
    description: "Flash Attention — running",
    shortcut: "R",
    to: "/labs",
  },
  {
    id: "terminal",
    title: "Open Terminal",
    description: "Attached shell session",
    shortcut: "⌃`",
    action: "terminal",
  },
  {
    id: "project",
    title: "Continue Project",
    description: "Build your own KV Cache",
    shortcut: "P",
    to: "/projects",
  },
];

export const recentLabs: LabState[] = [
  { id: "kv-cache", title: "KV Cache", status: "done", time: "2h ago" },
  {
    id: "continuous-batching",
    title: "Continuous Batching",
    status: "done",
    time: "yesterday",
  },
  { id: "flash-attention", title: "Flash Attention", status: "active", time: "now" },
  { id: "int8-quant", title: "INT8 Quantization", status: "failed", time: "3d ago" },
  { id: "paged-attention", title: "Paged Attention", status: "queued", time: "—" },
];

export const engineeringGraph: GraphNode[] = [
  {
    id: "inference",
    label: "Inference Engineering",
    state: "done",
    hint: "Foundations: the request lifecycle end to end.",
  },
  {
    id: "tokenization",
    label: "Tokenization",
    state: "done",
    hint: "BPE, vocab design, and detokenization edge cases.",
  },
  {
    id: "attention",
    label: "Attention",
    state: "active",
    hint: "Scaled dot-product, masking, and memory cost.",
  },
  {
    id: "kv-cache",
    label: "KV Cache",
    state: "locked",
    hint: "Cache layout, eviction, and reuse across turns.",
  },
  {
    id: "paged-attention",
    label: "Paged Attention",
    state: "locked",
    hint: "Block-based KV allocation without fragmentation.",
  },
  {
    id: "continuous-batching",
    label: "Continuous Batching",
    state: "locked",
    hint: "Scheduling requests that arrive mid-flight.",
  },
  {
    id: "speculative-decoding",
    label: "Speculative Decoding",
    state: "locked",
    hint: "Draft models, verification, and acceptance rate.",
  },
  {
    id: "serving",
    label: "Serving",
    state: "locked",
    hint: "HTTP, streaming, backpressure, and timeouts.",
  },
  {
    id: "production",
    label: "Production",
    state: "locked",
    hint: "SLOs, autoscaling, observability, and cost.",
  },
];

export const researchFeed: ResearchItem[] = [
  {
    id: "speculative-decoding",
    title: "Speculative decoding in production serving stacks",
    source: "arXiv",
    date: "Aug 2",
    readMinutes: 12,
    importance: "high",
    tag: "Research",
  },
  {
    id: "vllm-scheduler",
    title: "How the vLLM scheduler decides what runs next",
    source: "vLLM",
    date: "Jul 30",
    readMinutes: 8,
    importance: "medium",
    tag: "Serving",
  },
  {
    id: "fp8-kernels",
    title: "FP8 kernels: what actually breaks at scale",
    source: "NVIDIA",
    date: "Jul 28",
    readMinutes: 10,
    importance: "high",
    tag: "GPU",
  },
  {
    id: "cold-starts",
    title: "Cutting model cold starts to under two seconds",
    source: "Baseten",
    date: "Jul 24",
    readMinutes: 7,
    importance: "low",
    tag: "Optimization",
  },
  {
    id: "llama-serving",
    title: "Serving Llama at chat latency budgets",
    source: "Meta",
    date: "Jul 21",
    readMinutes: 9,
    importance: "medium",
    tag: "Engineering",
  },
];

export const terminalChallenge: TerminalChallengeState = {
  prompt: "oeh@workspace",
  command: "oeh bench --model llama-3-8b --batch 1,8,32 --measure tps,p95",
  title: "Measure throughput across batch sizes",
  objective:
    "Benchmark batch 1, 8 and 32, then explain why tokens/sec rises while p95 latency degrades.",
  expected: [
    "batch=1   tps=41.2   p95=104ms",
    "batch=8   tps=248.7  p95=193ms",
    "batch=32  tps=612.4  p95=488ms",
  ],
  difficulty: 2,
  estimateMinutes: 12,
};

export const continueProjects: ProjectState[] = [
  {
    id: "kv-cache",
    title: "Build your own KV Cache",
    summary: "Block allocator with eviction policy",
    completion: 62,
    lastEdited: "2h ago",
    remaining: "~3h left",
  },
  {
    id: "tokenizer",
    title: "Tokenizer",
    summary: "BPE trainer and round-trip encoder",
    completion: 88,
    lastEdited: "yesterday",
    remaining: "~40m left",
  },
  {
    id: "speculative-decoder",
    title: "Speculative Decoder",
    summary: "Draft model + verification loop",
    completion: 24,
    lastEdited: "4d ago",
    remaining: "~6h left",
  },
  {
    id: "inference-server",
    title: "Inference Server",
    summary: "Streaming HTTP with continuous batching",
    completion: 9,
    lastEdited: "1w ago",
    remaining: "~9h left",
  },
];

export const learningStats: StatState[] = [
  { id: "labs", label: "Labs completed", value: "24" },
  { id: "hours", label: "Hours coded", value: "61" },
  { id: "commands", label: "Commands executed", value: "1,284" },
  { id: "papers", label: "Papers read", value: "17" },
  { id: "projects", label: "Projects built", value: "5" },
];

export const contextToday = {
  goal: "Ship the batching endpoint and benchmark it.",
  milestone: { label: "Serving module unlock", progress: 68 },
  notes: [
    "KV cache reuse only helps when prefix matches.",
    "p95 is the number that pages you, not mean.",
  ],
  pinnedDocs: [
    { id: "vllm", label: "vLLM scheduler internals" },
    { id: "cuda", label: "CUDA streams cheat sheet" },
    { id: "http", label: "Streaming HTTP contract" },
  ],
  shortcuts: [
    { keys: "⌘K", label: "Command palette" },
    { keys: "⌃`", label: "Toggle terminal" },
    { keys: "⌘B", label: "Toggle sidebar" },
    { keys: "⌘/", label: "Toggle context panel" },
  ],
};
