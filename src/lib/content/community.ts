export const discussionCategories = [
  { id: "all", label: "All", count: 412 },
  { id: "questions", label: "Questions", count: 186 },
  { id: "labs", label: "Labs", count: 74 },
  { id: "projects", label: "Projects", count: 63 },
  { id: "research", label: "Research", count: 51 },
  { id: "showcase", label: "Showcase", count: 38 },
];

export const discussions = [
  {
    id: "d1",
    category: "Questions",
    title: "Why does enabling prefix caching lower my throughput at high concurrency?",
    author: "mira.dev",
    replies: 14,
    votes: 32,
    time: "18 min ago",
    tag: "kv-cache",
    answered: true,
    excerpt:
      "With 256 streams and enable_prefix_caching=True I get 1 480 tok/s; disabling it gives 1 710. Hash lookups shouldn't cost that much…",
  },
  {
    id: "d2",
    category: "Labs",
    title: "Lab 04 — my GPU block count never crosses 1 900",
    author: "tarun.k",
    replies: 9,
    votes: 21,
    time: "1 h ago",
    tag: "labs",
    answered: false,
    excerpt:
      "gpu_memory_utilization at 0.95 still reports 1 842 blocks. Is the activation reserve fixed?",
  },
  {
    id: "d3",
    category: "Research",
    title: "Speculative decoding acceptance rates on code vs prose — data from 40k requests",
    author: "s.oyelaran",
    replies: 27,
    votes: 88,
    time: "3 h ago",
    tag: "decoding",
    answered: false,
    excerpt:
      "Code completions accept 0.81 of drafted tokens, prose 0.62. Draft model is a 1B distill.",
  },
  {
    id: "d4",
    category: "Projects",
    title: "Show: queue-aware router cut our p95 TTFT by 38%",
    author: "elif.n",
    replies: 12,
    votes: 64,
    time: "6 h ago",
    tag: "serving",
    answered: false,
    excerpt:
      "Round-robin ignores that a replica mid-prefill is effectively unavailable. Scoring on pending seqs fixed it.",
  },
  {
    id: "d5",
    category: "Questions",
    title: "kubectl drain kills in-flight SSE streams — what's the right preStop?",
    author: "j.varga",
    replies: 18,
    votes: 41,
    time: "yesterday",
    tag: "k8s",
    answered: true,
    excerpt:
      "terminationGracePeriodSeconds 30 isn't enough when p99 generation is 24 s and prefill queues are deep.",
  },
];

export const showcases = [
  {
    id: "s1",
    title: "Triton fused attention — 1.8× over PyTorch SDPA",
    author: "n.okafor",
    stars: 214,
    tag: "cuda",
  },
  {
    id: "s2",
    title: "700-line container runtime in Go",
    author: "lea.m",
    stars: 178,
    tag: "linux",
  },
  { id: "s3", title: "KV block visualiser for vLLM", author: "hiro.t", stars: 132, tag: "serving" },
];

export const contributors = [
  { id: "c1", name: "s.oyelaran", answers: 214, tag: "inference" },
  { id: "c2", name: "mira.dev", answers: 187, tag: "serving" },
  { id: "c3", name: "n.okafor", answers: 156, tag: "cuda" },
  { id: "c4", name: "j.varga", answers: 141, tag: "kubernetes" },
  { id: "c5", name: "lea.m", answers: 98, tag: "linux" },
];

export const weeklyChallenge = {
  title: "Cut TTFT by 30% without touching the model",
  closes: "closes in 2 days",
  entries: 96,
  brief:
    "Same hardware, same weights, same quality bar. Publish a diff and a before/after flamegraph. Scoring is p95 TTFT at 128 concurrent streams.",
};

export const studyGroups = [
  { id: "g1", name: "Inference Engineering — cohort 7", members: 42, cadence: "Tue 19:00 UTC" },
  { id: "g2", name: "CUDA kernels reading group", members: 28, cadence: "Thu 16:00 UTC" },
  { id: "g3", name: "Kubernetes for GPU workloads", members: 35, cadence: "Sat 09:00 UTC" },
];

export const openSourceProjects = [
  { id: "o1", name: "oeh/kv-cache-explorer", issues: 12, language: "TypeScript" },
  { id: "o2", name: "oeh/latency-aware-router", issues: 7, language: "Rust" },
  { id: "o3", name: "oeh/lab-runner", issues: 19, language: "Go" },
];
