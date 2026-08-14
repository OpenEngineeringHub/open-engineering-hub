export const activeProject = {
  id: "streaming-proxy",
  name: "oeh/latency-aware-router",
  title: "Latency-aware router for model replicas",
  summary:
    "A Rust reverse proxy that routes chat completions across four vLLM replicas using live queue depth instead of round-robin, keeping p95 TTFT under 500 ms during traffic spikes.",
  completion: 62,
  build: "passing" as const,
  branch: "feat/queue-aware-routing",
  branches: [
    { name: "main", ahead: 0, behind: 0, protected: true },
    { name: "feat/queue-aware-routing", ahead: 11, behind: 2, protected: false },
    { name: "fix/sse-heartbeat", ahead: 3, behind: 0, protected: false },
  ],
  stack: ["Rust", "Tokio", "Hyper", "Prometheus", "Kubernetes"],
  architecture: ["client", "router", "queue probe", "replica pool", "GPU"],
  milestones: [
    { id: "m1", label: "Transport & SSE passthrough", state: "done" as const, due: "Jul 12" },
    { id: "m2", label: "Queue-depth probe + scoring", state: "active" as const, due: "Aug 09" },
    { id: "m3", label: "Failover & circuit breaking", state: "todo" as const, due: "Aug 21" },
    { id: "m4", label: "Load test at 512 streams", state: "todo" as const, due: "Sep 02" },
  ],
  tasks: [
    {
      id: "t1",
      label: "Stream response bodies without buffering",
      state: "done" as const,
      area: "transport",
    },
    {
      id: "t2",
      label: "Scrape /metrics every 250 ms per replica",
      state: "done" as const,
      area: "probe",
    },
    {
      id: "t3",
      label: "Score replicas by pending + running seqs",
      state: "active" as const,
      area: "routing",
    },
    {
      id: "t4",
      label: "Drain replica on PodDisruptionBudget event",
      state: "todo" as const,
      area: "k8s",
    },
    {
      id: "t5",
      label: "Emit ttft_seconds histogram",
      state: "todo" as const,
      area: "observability",
    },
  ],
  files: [
    { path: "src/main.rs", change: "+142 −18" },
    { path: "src/router/score.rs", change: "+96 −0" },
    { path: "src/probe/metrics.rs", change: "+61 −4" },
    { path: "deploy/router.yaml", change: "+27 −3" },
    { path: "README.md", change: "+40 −11" },
  ],
  timeline: [
    { t: "2h ago", msg: "score.rs: weight pending queue 3× over running", kind: "commit" as const },
    { t: "yesterday", msg: "CI green — 214 tests, 38 s", kind: "build" as const },
    { t: "2d ago", msg: "Load test: p95 TTFT 480 ms at 256 streams", kind: "note" as const },
    { t: "4d ago", msg: "Opened PR #34 queue-aware routing", kind: "pr" as const },
  ],
  deliverables: [
    "Router binary with Prometheus metrics",
    "Helm chart with HPA on tokens/sec",
    "Load test report at 128 / 256 / 512 streams",
    "Runbook for replica drain",
  ],
  acceptance: [
    { id: "a1", label: "p95 TTFT < 500 ms at 256 concurrent streams", done: true },
    { id: "a2", label: "Zero dropped streams during rolling restart", done: false },
    { id: "a3", label: "Router adds < 5 ms overhead at p99", done: true },
    { id: "a4", label: "Recovers from a dead replica in < 2 s", done: false },
  ],
  docs: [
    { title: "Architecture decision record 003 — scoring", minutes: 6 },
    { title: "Runbook: draining a replica", minutes: 4 },
    { title: "Metrics contract with vLLM", minutes: 3 },
  ],
};

export const projectList = [
  {
    id: "streaming-proxy",
    name: "latency-aware-router",
    summary: "Queue-depth routing across vLLM replicas",
    completion: 62,
    build: "passing" as const,
    hoursLeft: 9,
  },
  {
    id: "kv-explorer",
    name: "kv-cache-explorer",
    summary: "Visualise paged KV blocks during decode",
    completion: 38,
    build: "failing" as const,
    hoursLeft: 14,
  },
  {
    id: "fused-attn",
    name: "fused-attention-kernel",
    summary: "Triton kernel fusing QK^T, softmax and PV",
    completion: 12,
    build: "queued" as const,
    hoursLeft: 26,
  },
  {
    id: "container-runtime",
    name: "mini-container-runtime",
    summary: "Namespaces + cgroups v2 in 700 lines of Go",
    completion: 100,
    build: "passing" as const,
    hoursLeft: 0,
  },
];

export const projectMeta = {
  owner: "oeh",
  repo: "latency-aware-router",
  description:
    "A Rust reverse proxy that routes chat completions across four vLLM replicas using live queue depth instead of round-robin, keeping p95 TTFT under 500 ms during traffic spikes.",
  topics: ["rust", "tokio", "llm-serving", "kubernetes", "prometheus", "load-balancing"],
  stats: {
    stars: 214,
    watchers: 18,
    commits: 386,
    branch: "feat/queue-aware-routing",
    build: "passing" as const,
    contributors: 4,
    openIssues: 7,
  },
  license: "Apache-2.0",
  links: [
    { label: "Runbook", href: "#" },
    { label: "Metrics dashboard", href: "#" },
    { label: "Design doc", href: "#" },
  ],
};

export const kanban = {
  columns: [
    {
      id: "backlog",
      title: "Backlog",
      tickets: [
        { id: "ISS-41", title: "Emit ttft_seconds histogram", tag: "observability", size: "M" },
        {
          id: "ISS-44",
          title: "Add TLS passthrough for gRPC replicas",
          tag: "transport",
          size: "L",
        },
        { id: "ISS-47", title: "Document scoring weights in ADR-003", tag: "docs", size: "S" },
      ],
    },
    {
      id: "in-progress",
      title: "In progress",
      tickets: [
        {
          id: "ISS-33",
          title: "Score replicas by pending + running seqs",
          tag: "routing",
          size: "L",
        },
        {
          id: "ISS-39",
          title: "Drain replica on PodDisruptionBudget event",
          tag: "k8s",
          size: "M",
        },
      ],
    },
    {
      id: "review",
      title: "Review",
      tickets: [
        { id: "ISS-31", title: "Scrape /metrics every 250ms per replica", tag: "probe", size: "M" },
        {
          id: "ISS-29",
          title: "SSE heartbeat to keep idle streams alive",
          tag: "transport",
          size: "S",
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      tickets: [
        {
          id: "ISS-12",
          title: "Stream response bodies without buffering",
          tag: "transport",
          size: "M",
        },
        { id: "ISS-18", title: "Helm chart scaffolding", tag: "k8s", size: "L" },
        { id: "ISS-22", title: "Prometheus exporter skeleton", tag: "observability", size: "S" },
      ],
    },
  ],
};

export const fileTree = [
  {
    path: "src/",
    type: "dir" as const,
    message: "score.rs: weight pending queue 3× over running",
    time: "2h ago",
  },
  {
    path: "src/main.rs",
    type: "file" as const,
    message: "handle graceful shutdown on SIGTERM",
    time: "2h ago",
  },
  {
    path: "src/router/score.rs",
    type: "file" as const,
    message: "weight pending queue 3× over running",
    time: "2h ago",
  },
  {
    path: "src/router/mod.rs",
    type: "file" as const,
    message: "extract scoring trait",
    time: "3d ago",
  },
  {
    path: "src/probe/metrics.rs",
    type: "file" as const,
    message: "scrape /metrics every 250ms",
    time: "3d ago",
  },
  { path: "deploy/", type: "dir" as const, message: "add HPA on tokens/sec", time: "4d ago" },
  {
    path: "deploy/router.yaml",
    type: "file" as const,
    message: "add HPA on tokens/sec",
    time: "4d ago",
  },
  { path: "Cargo.toml", type: "file" as const, message: "bump tokio to 1.40", time: "6d ago" },
  { path: "README.md", type: "file" as const, message: "document local dev setup", time: "6d ago" },
];

export const deployments = [
  {
    env: "production",
    status: "success" as const,
    sha: "a1c93fe",
    duration: "1m 42s",
    when: "2h ago",
    log: [
      "Building release binary",
      "Running 214 tests",
      "Pushing image ghcr.io/oeh/router:a1c93fe",
      "Rolling update 4/4 pods",
      "Health checks green",
    ],
  },
  {
    env: "staging",
    status: "success" as const,
    sha: "f02b91d",
    duration: "1m 12s",
    when: "5h ago",
    log: [
      "Building release binary",
      "Running 214 tests",
      "Pushing image ghcr.io/oeh/router:f02b91d",
      "Rolling update 2/2 pods",
    ],
  },
  {
    env: "preview/pr-34",
    status: "building" as const,
    sha: "9e7dd21",
    duration: "0m 38s",
    when: "3m ago",
    log: ["Building release binary", "Running 214 tests…"],
  },
  {
    env: "preview/pr-31",
    status: "failed" as const,
    sha: "6b1aa04",
    duration: "0m 51s",
    when: "1d ago",
    log: [
      "Building release binary",
      "Running 214 tests",
      "FAILED probe::metrics::test_scrape_timeout",
    ],
  },
];
