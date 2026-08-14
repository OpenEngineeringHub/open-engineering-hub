/**
 * Lab workspace content.
 *
 * Everything the lab surface renders lives here so the UI layer stays purely
 * presentational: files, tasks, diagnostics, telemetry and dock streams.
 */

export type LabFile = {
  path: string;
  dir: string;
  language: "python" | "json" | "make" | "yaml";
  pinned?: boolean;
  git?: "modified" | "added" | "clean";
  code: string;
  diagnostics?: { line: number; level: "error" | "warn" | "info"; message: string }[];
  inline?: { line: number; result: string }[];
};

export const labFiles: LabFile[] = [
  {
    path: "serve.py",
    dir: "kv-sizing",
    language: "python",
    git: "modified",
    pinned: true,
    code: `from vllm import LLM, SamplingParams

# Llama-3.1-8B, GQA: 32 layers x 8 kv heads x 128 head_dim, fp16
LAYERS, KV_HEADS, HEAD_DIM, DTYPE_BYTES = 32, 8, 128, 2

def kv_bytes_per_token() -> int:
    # 2 tensors (K and V) per layer
    return 2 * LAYERS * KV_HEADS * HEAD_DIM * DTYPE_BYTES

# TODO: derive these from the footprint you computed above
GPU_MEMORY_UTILIZATION = 0.90
MAX_MODEL_LEN = 2048
MAX_NUM_SEQS = 128

llm = LLM(
    model="meta-llama/Llama-3.1-8B-Instruct",
    gpu_memory_utilization=GPU_MEMORY_UTILIZATION,
    max_model_len=MAX_MODEL_LEN,
    max_num_seqs=MAX_NUM_SEQS,
    kv_cache_dtype="auto",   # try "fp8" to halve the cache
    enable_prefix_caching=True,
)`,
    diagnostics: [
      {
        line: 12,
        level: "warn",
        message: "0.90 leaves 4 GiB unusable after the activation reserve — try 0.94.",
      },
      {
        line: 13,
        level: "error",
        message: "max_model_len 2048 x 128 seqs needs 32 GiB of cache; only 24 GiB free.",
      },
    ],
    inline: [
      { line: 8, result: "131072  # 128 KiB / token" },
      { line: 21, result: "GPU blocks: 1 842 (29 472 tokens)" },
    ],
  },
  {
    path: "loadgen.py",
    dir: "kv-sizing",
    language: "python",
    git: "clean",
    code: `import asyncio, time, httpx

CONCURRENCY = 128
PROMPT_TOKENS = 512
OUTPUT_TOKENS = 1536

async def stream_one(client: httpx.AsyncClient, i: int) -> float:
    t0 = time.perf_counter()
    async with client.stream("POST", "/v1/completions", json={
        "model": "meta-llama/Llama-3.1-8B-Instruct",
        "prompt": "x " * PROMPT_TOKENS,
        "max_tokens": OUTPUT_TOKENS,
        "stream": True,
    }) as r:
        async for _ in r.aiter_lines():
            return time.perf_counter() - t0
    return -1.0

async def main() -> None:
    async with httpx.AsyncClient(base_url="http://localhost:8000") as c:
        ttfts = await asyncio.gather(*(stream_one(c, i) for i in range(CONCURRENCY)))
    ttfts.sort()
    print(f"p95 ttft = {ttfts[int(len(ttfts) * 0.95)] * 1000:.0f} ms")`,
  },
  {
    path: "config.json",
    dir: "kv-sizing",
    language: "json",
    git: "clean",
    code: `{
  "hidden_size": 4096,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "head_dim": 128,
  "max_position_embeddings": 131072,
  "torch_dtype": "bfloat16"
}`,
  },
  {
    path: "bench.yaml",
    dir: "kv-sizing/bench",
    language: "yaml",
    git: "added",
    code: `run: kv-cache-128
targets:
  throughput_tok_s: 1900
  p95_ttft_ms: 500
  preempted_requests: 0
  gpu_util_pct: 85
sweep:
  gpu_memory_utilization: [0.88, 0.92, 0.94]
  max_model_len: [1024, 1536, 2048]
  kv_cache_dtype: [auto, fp8]`,
  },
  {
    path: "Makefile",
    dir: "kv-sizing",
    language: "make",
    git: "clean",
    code: `serve:
\tpython serve.py

bench:
\tpython loadgen.py --concurrency 128

validate:
\tpytest -q tests/ && python bench/report.py`,
  },
];

export type LabTask = {
  id: string;
  label: string;
  done: boolean;
  difficulty: number;
  minutes: number;
  knowledge: string[];
  description: string;
  expected: string;
  insight: string;
  mistakes: string[];
  optimization: string;
  paper?: { title: string; ref: string };
  production?: string;
  children?: { id: string; label: string; done: boolean }[];
};

export const labTasks: LabTask[] = [
  {
    id: "t1",
    label: "Read config.json and record the attention geometry",
    done: true,
    difficulty: 1,
    minutes: 4,
    knowledge: ["Transformer attention", "GQA"],
    description:
      "Pull hidden_size, num_hidden_layers, num_key_value_heads and head_dim out of the model config. With grouped-query attention the cache scales with KV heads, not query heads.",
    expected: "layers=32, kv_heads=8, head_dim=128, dtype=bf16",
    insight:
      "GQA is a memory decision before it is a quality decision: 32 query heads sharing 8 KV heads cuts the cache 4x.",
    mistakes: [
      "Using num_attention_heads (32) instead of num_key_value_heads (8) — inflates the cache 4x.",
    ],
    optimization:
      "Record head_dim explicitly; some configs omit it and it must be derived as hidden_size / heads.",
    paper: { title: "GQA: Training Generalized Multi-Query Transformers", ref: "arXiv:2305.13245" },
    production: "vLLM reads exactly these four fields to size its block allocator at startup.",
    children: [
      { id: "t1a", label: "hidden_size = 4096", done: true },
      { id: "t1b", label: "num_key_value_heads = 8", done: true },
    ],
  },
  {
    id: "t2",
    label: "Compute bytes per token for the FP16 KV cache",
    done: true,
    difficulty: 2,
    minutes: 6,
    knowledge: ["KV cache math", "Memory layout"],
    description:
      "bytes/token = 2 (K and V) x layers x kv_heads x head_dim x dtype_bytes. Verify against the number vLLM logs at boot.",
    expected: "131072 bytes/token (128 KiB)",
    insight: "128 KiB per token means one 2 048-token stream costs 256 MiB — before batching.",
    mistakes: ["Forgetting the factor of 2 for K and V.", "Mixing bits and bytes for the dtype."],
    optimization: "FP8 KV halves this to 64 KiB/token with negligible quality loss on 8B models.",
    production: "Anthropic and OpenAI serving stacks both budget cache in tokens, not requests.",
  },
  {
    id: "t3",
    label: "Set gpu_memory_utilization and max_model_len",
    done: false,
    difficulty: 4,
    minutes: 14,
    knowledge: ["vLLM scheduler", "PagedAttention"],
    description:
      "Weights take 15.02 GiB of the 40 GiB card. After the activation reserve you have roughly 23 GiB for cache. Choose a utilization and context length so 128 concurrent streams never preempt.",
    expected: "GPU blocks >= 2 048 and no PreemptionMode.RECOMPUTE in the log",
    insight:
      "gpu_memory_utilization is a fraction of total VRAM, not of free VRAM — raising it past 0.94 starves the activation arena and OOMs mid-run.",
    mistakes: [
      "Raising utilization to 0.98 and OOMing during the first prefill burst.",
      "Leaving max_model_len at the config maximum of 131072.",
    ],
    optimization:
      "Switch kv_cache_dtype to fp8 before shortening context — quality cost is lower than truncation.",
    paper: {
      title: "Efficient Memory Management for LLM Serving with PagedAttention",
      ref: "arXiv:2309.06180",
    },
    production: "Every vLLM deployment at scale pins this pair per GPU SKU rather than per model.",
    children: [
      { id: "t3a", label: "gpu_memory_utilization tuned", done: false },
      { id: "t3b", label: "max_model_len tuned", done: false },
      { id: "t3c", label: "kv_cache_dtype decided", done: false },
    ],
  },
  {
    id: "t4",
    label: "Run the load generator at 128 streams",
    done: false,
    difficulty: 3,
    minutes: 10,
    knowledge: ["Async load testing", "TTFT"],
    description:
      "Drive 128 concurrent streams at 512 prompt / 1 536 output tokens and record p95 TTFT.",
    expected: "p95 TTFT < 500 ms, throughput >= 1 900 tok/s",
    insight:
      "TTFT degrades non-linearly once the scheduler starts queueing prefills behind decode batches.",
    mistakes: [
      "Measuring wall clock instead of first-chunk arrival.",
      "Running the generator on the same GPU host.",
    ],
    optimization: "Enable chunked prefill so long prompts do not block the decode loop.",
    production: "Cloudflare Workers AI gates rollout on p95 TTFT, not mean latency.",
  },
  {
    id: "t5",
    label: "Assert preempted_requests == 0",
    done: false,
    difficulty: 3,
    minutes: 8,
    knowledge: ["Scheduler metrics", "Prometheus"],
    description: "Scrape /metrics after the run and assert the preemption counter never moved.",
    expected: "vllm:num_preemptions_total == 0",
    insight: "A single preemption re-runs prefill for that sequence and roughly doubles its TTFT.",
    mistakes: ["Reading the gauge mid-run before the scheduler settles."],
    optimization:
      "Alert on preemption rate, not absolute count — it is the earliest capacity signal you have.",
    production: "Preemption rate is a page-worthy SLO at every large inference provider.",
  },
];

export type ValidationCheck = {
  id: string;
  label: string;
  state: "pass" | "fail" | "pending";
  ms: number;
  expected: string;
  actual: string;
  reason?: string;
  fix?: string;
};

export const labValidation: ValidationCheck[] = [
  {
    id: "v1",
    label: "Server boots without OOM",
    state: "pass",
    ms: 2140,
    expected: "process alive after warmup",
    actual: "alive, 15.02 GiB weights resident",
  },
  {
    id: "v2",
    label: "kv_bytes_per_token == 131072",
    state: "pass",
    ms: 4,
    expected: "131072",
    actual: "131072",
  },
  {
    id: "v3",
    label: "GPU blocks satisfy 128 streams @ 2048 tokens",
    state: "fail",
    ms: 12,
    expected: ">= 2048 blocks (32 768 tokens)",
    actual: "1842 blocks (29 472 tokens)",
    reason:
      "gpu_memory_utilization=0.90 leaves 23.1 GiB for cache; 128 x 2 048 tokens needs 32 GiB at fp16.",
    fix: 'Raise utilization to 0.94 and set kv_cache_dtype="fp8", or drop max_model_len to 1 536.',
  },
  {
    id: "v4",
    label: "preempted_requests == 0",
    state: "fail",
    ms: 812,
    expected: "0",
    actual: "14",
    reason:
      "The scheduler evicted running sequences to admit new ones once the block pool was exhausted.",
    fix: "Fix v3 first — preemption is a symptom of the block shortage, not an independent failure.",
  },
  {
    id: "v5",
    label: "p95 TTFT < 500 ms",
    state: "pending",
    ms: 0,
    expected: "< 500 ms",
    actual: "not measured",
  },
];

export const labScores = [
  { label: "Correctness", value: 62, tone: "warning" as const },
  { label: "Memory", value: 71, tone: "accent" as const },
  { label: "Latency", value: 48, tone: "warning" as const },
  { label: "GPU utilisation", value: 88, tone: "primary" as const },
  { label: "Production readiness", value: 55, tone: "warning" as const },
];

export type Metric = {
  id: string;
  label: string;
  value: string;
  target: string;
  ok: boolean;
  series: number[];
};

export const labMetrics: Metric[] = [
  {
    id: "throughput",
    label: "Throughput",
    value: "1 612 tok/s",
    target: ">= 1 900",
    ok: false,
    series: [820, 1140, 1390, 1520, 1601, 1588, 1640, 1612, 1575, 1612, 1660, 1612],
  },
  {
    id: "ttft",
    label: "p95 TTFT",
    value: "612 ms",
    target: "< 500 ms",
    ok: false,
    series: [380, 402, 455, 512, 588, 640, 690, 612, 604, 655, 628, 612],
  },
  {
    id: "vram",
    label: "GPU memory",
    value: "36.1 / 40 GiB",
    target: "< 38",
    ok: true,
    series: [15, 22, 28, 31, 33, 34, 35, 36, 36, 36, 36, 36],
  },
  {
    id: "gpu",
    label: "GPU util",
    value: "88%",
    target: "> 85%",
    ok: true,
    series: [40, 62, 74, 81, 86, 89, 91, 88, 87, 90, 88, 88],
  },
  {
    id: "power",
    label: "Power",
    value: "318 W",
    target: "< 400 W",
    ok: true,
    series: [120, 190, 240, 280, 305, 318, 322, 318, 310, 320, 318, 318],
  },
  {
    id: "temp",
    label: "Temperature",
    value: "71 °C",
    target: "< 84 °C",
    ok: true,
    series: [42, 51, 58, 63, 67, 70, 72, 71, 70, 71, 72, 71],
  },
];

export const labDock: Record<string, string[]> = {
  shell: [
    "engineer@lab-a100:~/kv-sizing$ make serve",
    "INFO  loading weights meta-llama/Llama-3.1-8B-Instruct",
    "INFO  model weights took 15.02 GiB",
    "INFO  # GPU blocks: 1842, # CPU blocks: 2048",
    "INFO  server listening on http://0.0.0.0:8000",
    "engineer@lab-a100:~/kv-sizing$ ",
  ],
  output: [
    "kv_bytes_per_token = 131072",
    "required_cache_gib = 32.0",
    "available_cache_gib = 23.1",
    "deficit_gib = 8.9",
  ],
  logs: [
    "12:05:10 WARN  Sequence group cmpl-91 preempted by PreemptionMode.RECOMPUTE",
    "12:05:10 WARN  Sequence group cmpl-104 preempted by PreemptionMode.RECOMPUTE",
    "12:05:11 ERROR preempted_requests=14 exceeds allowed threshold 0",
    "12:05:12 INFO  running: 114 reqs, waiting: 14 reqs, gpu cache usage: 99.8%",
  ],
  tests: [
    "tests/test_kv_math.py::test_bytes_per_token        PASSED   [ 4ms]",
    "tests/test_blocks.py::test_block_budget            FAILED   [ 12ms]",
    "tests/test_sched.py::test_no_preemption            FAILED   [812ms]",
    "tests/test_boot.py::test_server_boots              PASSED   [2140ms]",
    "2 failed, 2 passed in 2.97s",
  ],
  profiler: [
    "  ncalls  tottime  cumtime  function",
    "   12844    4.812    9.201  PagedAttention.forward",
    "    1024    2.140    2.140  BlockAllocator.allocate",
    "     128    1.902    3.310  Scheduler._schedule_prefills",
    "      14    0.884    1.740  Scheduler._preempt",
  ],
  network: [
    "POST /v1/completions   200  stream  ttft 612ms  dur 8.4s   1536 tok",
    "POST /v1/completions   200  stream  ttft 588ms  dur 8.1s   1536 tok",
    "GET  /metrics          200  json    ttft   4ms  dur 0.01s",
    "POST /v1/completions   200  stream  ttft 941ms  dur 9.9s   1536 tok  (preempted)",
  ],
  gpu: [
    "GPU 0  A100-SXM4-40GB   util 88%   mem 36.1/40.0 GiB   318 W   71 °C",
    "  procs: python serve.py (36.0 GiB)",
    "  ecc errors: 0   throttle: none   pcie rx 1.2 GB/s tx 0.4 GB/s",
  ],
};

export const labDebug = {
  callStack: [
    "Scheduler._schedule_prefills (scheduler.py:812)",
    "BlockSpaceManager.can_allocate (block_manager.py:214)",
    "BlockAllocator.allocate (allocator.py:96)",
    "LLMEngine.step (llm_engine.py:1044)",
  ],
  variables: [
    { name: "num_gpu_blocks", value: "1842" },
    { name: "block_size", value: "16" },
    { name: "num_running_seqs", value: "114" },
    { name: "num_waiting_seqs", value: "14" },
    { name: "gpu_cache_usage", value: "0.998" },
  ],
  breakpoints: [
    { file: "serve.py", line: 21, enabled: true },
    { file: "loadgen.py", line: 22, enabled: false },
  ],
  timeline: [
    { t: "0.00s", event: "engine init" },
    { t: "25.0s", event: "weights resident (15.02 GiB)" },
    { t: "26.1s", event: "block allocator sized: 1842 blocks" },
    { t: "69.0s", event: "first preemption" },
    { t: "70.2s", event: "threshold breached" },
  ],
};

export const labEnvironment = {
  status: "running" as const,
  runtime: "A100-SXM4-40GB · CUDA 12.4 · Python 3.11",
  uptime: "14m 22s",
  dependencies: [
    { name: "vllm", version: "0.6.3", ok: true },
    { name: "torch", version: "2.4.1+cu124", ok: true },
    { name: "transformers", version: "4.44.2", ok: true },
    { name: "httpx", version: "0.27.2", ok: true },
    { name: "flashinfer", version: "not installed", ok: false },
  ],
};

export const labResources = [
  { title: "PagedAttention (vLLM paper)", meta: "arXiv:2309.06180" },
  { title: "vLLM engine args reference", meta: "docs · engine_args" },
  { title: "Lesson · KV cache geometry", meta: "10 min read" },
  { title: "NVIDIA A100 memory hierarchy", meta: "whitepaper" },
];

export const labMeta = {
  id: "kv-cache-sizing",
  title: "Size the KV cache for 128 concurrent streams",
  track: "LLM Serving · Lab 04",
  difficulty: 4,
  minutes: 45,
  xp: 320,
  skills: ["KV cache math", "vLLM scheduler", "GPU memory budgeting", "Load testing"],
  mission:
    "An 8B model on a 40 GB A100 starts evicting sequences at 96 concurrent streams. Compute the KV footprint per token, then choose a block size and memory budget that sustains 128 streams at 2 048 tokens without a single preemption.",
  objectives: [
    "Derive KV bytes per token from the model config",
    "Compute total cache demand for the target concurrency",
    "Configure vLLM so preemption count stays at zero",
    "Verify with a three-minute load test",
  ],
  hints: [
    {
      id: "h1",
      title: "Where does the memory actually go?",
      body: "Weights are static: 8B x 2 bytes ≈ 16 GiB. Everything left after the activation reserve is cache. Start from free memory, not total.",
    },
    {
      id: "h2",
      title: "The formula",
      body: "bytes/token = 2 x layers x kv_heads x head_dim x dtype_bytes. For Llama-3.1-8B GQA: 2 x 32 x 8 x 128 x 2 = 131 072 B ≈ 128 KiB/token.",
    },
    {
      id: "h3",
      title: "Closing it out",
      body: "128 streams x 2 048 tokens x 128 KiB ≈ 32 GiB — more than the 23 GiB left. Drop max_model_len or enable FP8 KV to halve the footprint.",
    },
  ],
};

export const labShortcuts = [
  { keys: ["⌘", "P"], action: "Command palette" },
  { keys: ["⌘", "B"], action: "Lab sidebar" },
  { keys: ["⌘", "J"], action: "Panel" },
  { keys: ["⌘", "I"], action: "Assistant" },
  { keys: ["Ctrl", "↵"], action: "Run" },
  { keys: ["Ctrl", "⇧", "↵"], action: "Validate" },
];

export const assistantActions = [
  "Explain this code",
  "Debug the preemption",
  "Optimise memory",
  "Generate tests",
  "Explain the logs",
  "Analyse performance",
];
