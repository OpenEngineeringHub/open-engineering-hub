export type LabTask = { id: string; label: string; done: boolean };

export const labCatalog = [
  {
    id: "kv-cache-sizing",
    title: "Size the KV cache for 128 concurrent streams",
    track: "LLM Serving",
    difficulty: 4,
    minutes: 45,
    xp: 320,
    status: "active" as const,
  },
  {
    id: "sse-proxy",
    title: "Stop nginx from buffering an SSE stream",
    track: "Networking",
    difficulty: 3,
    minutes: 30,
    xp: 210,
    status: "done" as const,
  },
  {
    id: "cgroup-oom",
    title: "Debug an OOM kill from cgroup v2 events",
    track: "Linux",
    difficulty: 3,
    minutes: 35,
    xp: 240,
    status: "done" as const,
  },
  {
    id: "image-slim",
    title: "Cut a CUDA image from 6.2 GB to 1.4 GB",
    track: "Docker",
    difficulty: 2,
    minutes: 25,
    xp: 160,
    status: "queued" as const,
  },
  {
    id: "spec-decode",
    title: "Implement draft-model speculative decoding",
    track: "Inference",
    difficulty: 5,
    minutes: 70,
    xp: 480,
    status: "locked" as const,
  },
];

export const activeLab = {
  id: "kv-cache-sizing",
  title: "Size the KV cache for 128 concurrent streams",
  track: "LLM Serving · Lab 04",
  difficulty: 4,
  minutes: 45,
  xp: 320,
  requirements: ["GPU runtime", "vLLM 0.6+", "Linux shell"],
  objective:
    "An 8B model on a 40 GB A100 starts evicting sequences at 96 concurrent streams. Compute the KV footprint per token, then choose a block size and gpu_memory_utilization that sustains 128 streams at 2 048 tokens without preemption.",
  objectives: [
    "Derive KV bytes per token from model config",
    "Compute total cache demand for the target concurrency",
    "Configure vLLM so preemption count stays at zero",
    "Verify with a 3-minute load test",
  ],
  tasks: [
    {
      id: "t1",
      label: "Read config.json and record hidden_size, num_kv_heads, layers",
      done: true,
    },
    { id: "t2", label: "Compute bytes/token for FP16 KV", done: true },
    { id: "t3", label: "Set --gpu-memory-utilization and --max-model-len", done: false },
    { id: "t4", label: "Run the load generator at 128 streams", done: false },
    { id: "t5", label: "Assert preempted_requests == 0", done: false },
  ],
  hints: [
    {
      id: "h1",
      title: "Where does the memory actually go?",
      body: "Weights are static: 8B × 2 bytes ≈ 16 GB. Everything left over after activation reserve is KV cache. Start from free memory, not total.",
    },
    {
      id: "h2",
      title: "The formula",
      body: "bytes/token = 2 (K and V) × layers × num_kv_heads × head_dim × dtype_bytes. For Llama-3.1-8B GQA: 2 × 32 × 8 × 128 × 2 = 131 072 B ≈ 128 KiB/token.",
    },
    {
      id: "h3",
      title: "Closing it out",
      body: "128 streams × 2 048 tokens × 128 KiB ≈ 32 GiB — more than the 24 GB left. Either drop max-model-len to 1 024 or enable FP8 KV cache to halve the footprint.",
    },
  ],
  files: [
    { path: "serve.py", active: true },
    { path: "loadgen.py", active: false },
    { path: "config.json", active: false },
    { path: "Makefile", active: false },
  ],
  editorCode: `from vllm import LLM, SamplingParams

# TODO: derive these from the KV footprint you computed
GPU_MEMORY_UTILIZATION = 0.90
MAX_MODEL_LEN = 2048
MAX_NUM_SEQS = 128

llm = LLM(
    model="meta-llama/Llama-3.1-8B-Instruct",
    gpu_memory_utilization=GPU_MEMORY_UTILIZATION,
    max_model_len=MAX_MODEL_LEN,
    max_num_seqs=MAX_NUM_SEQS,
    kv_cache_dtype="auto",   # try "fp8" if you run out of blocks
    enable_prefix_caching=True,
)`,
  logs: [
    {
      t: "12:04:01",
      level: "info" as const,
      msg: "loading weights meta-llama/Llama-3.1-8B-Instruct",
    },
    { t: "12:04:26", level: "info" as const, msg: "model weights took 15.02 GiB" },
    { t: "12:04:27", level: "info" as const, msg: "# GPU blocks: 1 842, # CPU blocks: 2 048" },
    {
      t: "12:05:10",
      level: "warn" as const,
      msg: "Sequence group cmpl-91 preempted by PreemptionMode.RECOMPUTE",
    },
    {
      t: "12:05:11",
      level: "error" as const,
      msg: "preempted_requests=14 exceeds allowed threshold 0",
    },
  ],
  expected: [
    "kv_bytes_per_token = 131072",
    "required_cache_gib  = 32.0",
    "preempted_requests  = 0",
    "throughput          >= 1900 tok/s",
  ],
  validation: [
    { id: "v1", label: "serve.py starts without OOM", state: "pass" as const },
    { id: "v2", label: "GPU blocks ≥ 2 048", state: "fail" as const },
    { id: "v3", label: "preempted_requests == 0", state: "fail" as const },
    { id: "v4", label: "p95 TTFT < 500 ms", state: "pending" as const },
  ],
  perf: [
    { label: "Throughput", value: "1 612 tok/s", target: "≥ 1 900" },
    { label: "p95 TTFT", value: "612 ms", target: "< 500 ms" },
    { label: "GPU util", value: "88%", target: "> 85%" },
    { label: "Preemptions", value: "14", target: "0" },
  ],
  mentor: [
    "Your GPU blocks number is the real budget — 1 842 blocks × 16 tokens = 29 472 tokens of cache.",
    "128 streams at 2 048 tokens needs 262 144 tokens of cache. Something has to give: length, concurrency or dtype.",
  ],
  errors: [
    {
      id: "e1",
      title: "PreemptionMode.RECOMPUTE (14×)",
      body: "The scheduler evicted running sequences to admit new ones. Every eviction re-runs prefill and doubles TTFT for that request.",
    },
  ],
};

export type TestCase = { id: string; name: string; state: "pass" | "fail" | "pending"; ms: number };

export const labTests: TestCase[] = [
  { id: "tc1", name: "kv_bytes_per_token equals 131072", state: "pass", ms: 4 },
  { id: "tc2", name: "gpu blocks satisfy 128 streams @ 2048 tok", state: "fail", ms: 12 },
  { id: "tc3", name: "preempted_requests == 0", state: "fail", ms: 812 },
  { id: "tc4", name: "throughput >= 1900 tok/s", state: "pending", ms: 0 },
  { id: "tc5", name: "server boots without OOM", state: "pass", ms: 2140 },
];

export const labKeymap = [
  { keys: ["Ctrl", "Enter"], action: "Run" },
  { keys: ["Ctrl", "Shift", "Enter"], action: "Submit" },
  { keys: ["Ctrl", "K"], action: "Command palette" },
];
