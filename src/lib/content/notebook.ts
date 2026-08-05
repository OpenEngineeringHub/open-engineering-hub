export type Note = {
  id: string;
  title: string;
  folder: string;
  tags: string[];
  updated: string;
  pinned: boolean;
  backlinks: string[];
  body: string;
};

export const noteFolders = [
  { id: "daily", label: "Daily", count: 24 },
  { id: "lessons", label: "Lesson notes", count: 18 },
  { id: "labs", label: "Lab notes", count: 11 },
  { id: "research", label: "Research notes", count: 9 },
  { id: "projects", label: "Project notes", count: 7 },
];

export const noteTags = ["kv-cache", "cuda", "networking", "k8s", "debugging", "throughput", "sse"];

export const notes: Note[] = [
  {
    id: "kv-math",
    title: "KV cache math — the only formula that matters",
    folder: "Lab notes",
    tags: ["kv-cache", "throughput"],
    updated: "12 min ago",
    pinned: true,
    backlinks: ["Lab 04 — KV sizing", "PagedAttention (SOSP'23)"],
    body: `## Bytes per token

\`\`\`text
bytes/token = 2 (K,V) × layers × kv_heads × head_dim × dtype_bytes
Llama-3.1-8B  = 2 × 32 × 8 × 128 × 2 = 131 072 B = 128 KiB
\`\`\`

| Concurrency | Ctx len | Cache needed |
| --- | --- | --- |
| 32 | 2048 | 8 GiB |
| 128 | 2048 | 32 GiB |
| 128 | 8192 | 128 GiB |

> FP8 KV halves this. Everything else is negotiation with the product team about context length.

Backlink: [[Lab 04 — KV sizing]]`,
  },
  {
    id: "sse-buffering",
    title: "Why the proxy ate my tokens",
    folder: "Lesson notes",
    tags: ["networking", "sse", "debugging"],
    updated: "2 h ago",
    pinned: true,
    backlinks: ["Streaming tokens over SSE"],
    body: `Three layers buffer by default:

1. **gzip middleware** — waits for a block. Fix: \`Cache-Control: no-transform\`.
2. **nginx** — \`proxy_buffering on\` by default. Fix: \`X-Accel-Buffering: no\`.
3. **The framework** — any wrapper that materialises the generator.

\`\`\`bash
curl -N -H 'Accept: text/event-stream' localhost:8000/v1/stream
\`\`\`

If \`-N\` streams and the browser doesn't, it's the edge, not the app.`,
  },
  {
    id: "daily-0805",
    title: "2026-08-05 — daily",
    folder: "Daily",
    tags: ["k8s", "debugging"],
    updated: "5 h ago",
    pinned: false,
    backlinks: ["latency-aware-router"],
    body: `- Router scoring: weight pending queue 3× over running seqs. p95 TTFT 612 → 480 ms.
- Drain still drops streams — PDB fires before in-flight generations finish.
- Idea: 30 s preStop hook that stops admission but keeps decoding.
- Read half of FlashAttention-2. Online softmax finally clicked.`,
  },
  {
    id: "nsight",
    title: "Nsight Compute cheat sheet",
    folder: "Research notes",
    tags: ["cuda", "debugging"],
    updated: "yesterday",
    pinned: false,
    backlinks: ["FlashAttention-2"],
    body: `\`\`\`bash
ncu --set full -o report ./attn_bench
ncu --metrics sm__throughput.avg.pct_of_peak_sustained_elapsed ./attn_bench
nsys profile -t cuda,nvtx,osrt python bench.py
\`\`\`

Check in order: memory throughput %, achieved occupancy, warp stall reasons.
If stalls are \`long_scoreboard\`, you're waiting on global memory — tile harder.`,
  },
  {
    id: "oom",
    title: "Reading a cgroup v2 OOM event",
    folder: "Lab notes",
    tags: ["debugging"],
    updated: "3 d ago",
    pinned: false,
    backlinks: ["Lab 02 — cgroup OOM"],
    body: `\`\`\`bash
cat /sys/fs/cgroup/<slice>/memory.events
# oom_kill 1  → the kernel killed something inside this cgroup
dmesg -T | grep -i 'killed process'
\`\`\`

RSS at kill time ≠ peak. Use \`memory.peak\` for the real high-water mark.`,
  },
  {
    id: "rollout",
    title: "Zero-downtime model rollout checklist",
    folder: "Project notes",
    tags: ["k8s"],
    updated: "4 d ago",
    pinned: false,
    backlinks: ["latency-aware-router"],
    body: `1. New replica passes readiness only after a warm-up generation.
2. Router stops admitting to the old replica, keeps streaming existing ones.
3. preStop sleep ≥ longest expected generation (p99 ≈ 24 s).
4. PDB maxUnavailable: 1 with 4 replicas.
5. Verify: zero 5xx and zero truncated streams in the rollout window.`,
  },
];
