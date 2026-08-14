export type LessonNode = {
  id: string;
  title: string;
  minutes: number;
  status: "done" | "active" | "todo";
};

export type LessonSection = {
  id: string;
  title: string;
  lessons: LessonNode[];
};

export const lessonTree: LessonSection[] = [
  {
    id: "networking",
    title: "Networking",
    lessons: [
      { id: "tcp", title: "TCP congestion & bufferbloat", minutes: 14, status: "done" },
      { id: "http2", title: "HTTP/2 vs gRPC streaming", minutes: 16, status: "done" },
      { id: "streaming", title: "Streaming tokens over SSE", minutes: 18, status: "active" },
      { id: "lb", title: "Load balancing model replicas", minutes: 12, status: "todo" },
    ],
  },
  {
    id: "serving",
    title: "LLM Serving",
    lessons: [
      { id: "batching", title: "Continuous batching", minutes: 20, status: "todo" },
      { id: "kv", title: "PagedAttention & KV blocks", minutes: 22, status: "todo" },
      { id: "prefill", title: "Prefill / decode disaggregation", minutes: 19, status: "todo" },
    ],
  },
  {
    id: "inference",
    title: "Inference Engineering",
    lessons: [
      { id: "spec", title: "Speculative decoding", minutes: 24, status: "todo" },
      { id: "quant", title: "FP8 and INT4 quantization", minutes: 21, status: "todo" },
      { id: "graphs", title: "CUDA graphs & kernel fusion", minutes: 26, status: "todo" },
    ],
  },
  {
    id: "distributed",
    title: "Distributed Systems",
    lessons: [
      { id: "consensus", title: "Raft in practice", minutes: 28, status: "todo" },
      { id: "backpressure", title: "Backpressure & queueing theory", minutes: 17, status: "todo" },
    ],
  },
];

export const activeLesson = {
  id: "streaming",
  track: "Networking",
  chapter: "Chapter 3 · Transport",
  title: "Streaming tokens over SSE",
  readMinutes: 18,
  difficulty: "Intermediate",
  prerequisites: ["HTTP semantics", "Sockets", "Async generators"],
  progress: 42,
  objective:
    "Deliver the first token in under 200 ms and keep every subsequent token flowing through proxies, compression layers and browsers without buffering.",
  objectives: [
    "Model latency as TTFT and TPOT instead of a single response time.",
    "Identify which hop in the request path is holding your tokens.",
    "Ship an SSE endpoint that survives proxies, gzip and idle timeouts.",
  ],
  toc: [
    { id: "why", label: "Why streaming changes the transport" },
    { id: "architecture", label: "Request path architecture" },
    { id: "implementation", label: "Server implementation" },
    { id: "insight", label: "Production insight" },
    { id: "try", label: "Try yourself" },
    { id: "check", label: "Check your understanding" },
    { id: "pitfalls", label: "Common mistakes" },
    { id: "performance", label: "Performance notes" },
    { id: "summary", label: "Summary" },
  ],
  pipeline: ["client", "edge proxy", "router", "vLLM replica", "GPU"],
};

export const lessonServerCode = `# FastAPI: flush-correct SSE for token streaming
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()

async def token_stream(prompt: str):
    # yield a comment frame immediately so proxies commit headers
    yield ": open\\n\\n"
    async for tok in engine.generate(prompt):
        yield f"data: {tok.text}\\n\\n"
    yield "data: [DONE]\\n\\n"

@app.post("/v1/stream")
async def stream(prompt: str):
    return StreamingResponse(
        token_stream(prompt),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",  # kills gzip buffering
            "X-Accel-Buffering": "no",                  # nginx: do not buffer
            "Connection": "keep-alive",
        },
    )`;

export const lessonClientCode = `# Verify the stream is actually incremental
curl -N -X POST https://api.internal/v1/stream \\
  -H 'content-type: application/json' \\
  -d '{"prompt":"explain bufferbloat"}' \\
  | ts '[%.T]'`;

export const lessonMath =
  "TTFT = queue_wait + prefill_time + first_flush\nTPOT ≈ (decode_steps × step_latency) / tokens";

export const lessonFormula = {
  title: "Latency model",
  lhs: "TTFT",
  terms: ["queue wait", "prefill", "first flush"],
  note: "Only the last term is transport. If TTFT moves when you change proxies, the transport is your bug.",
};

export const lessonQuestions = [
  {
    id: "q1",
    scenario: "Incident, 03:12 UTC",
    prompt:
      "A client sees the whole response arrive at once after 4 s. Which layer is most likely at fault?",
    options: [
      "The GPU is running out of KV cache",
      "A proxy is buffering because the response is gzip-encoded",
      "The tokenizer is slow",
      "TCP slow start",
    ],
    answer: 1,
    explanation:
      "Compression middleware buffers until it has a full block. Disable transform encoding for event-stream responses (no-transform, X-Accel-Buffering: no).",
  },
  {
    id: "q2",
    scenario: "Design review",
    prompt: "Which metric best captures perceived responsiveness for a chat UI?",
    options: ["Requests per second", "Time to first token", "GPU utilization", "Batch size"],
    answer: 1,
    explanation:
      "TTFT dominates perceived latency; throughput matters for cost, but the user feels the first flush.",
  },
];

export const lessonCallouts = [
  {
    id: "best",
    kind: "best-practice" as const,
    title: "Send a heartbeat frame every 15 s",
    body: "Idle connections are reaped by load balancers at 30–60 s. A `: ping` comment frame keeps the socket alive without polluting the token stream.",
  },
  {
    id: "mistake",
    kind: "mistake" as const,
    title: "Never buffer the generator to add a trailer",
    body: "Wrapping the async generator to compute a token count forces full materialisation, turning a streaming endpoint back into a unary one.",
  },
  {
    id: "tip",
    kind: "tip" as const,
    title: "Backpressure is your friend",
    body: "If the client stops reading, let the generator block. Dropping the request frees a decode slot for someone who is still listening.",
  },
];

export const lessonInsights = [
  {
    id: "cloudflare",
    org: "Cloudflare",
    title: "Edge compression is opt-out, not opt-in",
    body: "Any CDN that rewrites Content-Encoding will re-buffer an event stream. Cloudflare honours `Cache-Control: no-transform` — most teams discover this only after a p95 TTFT regression that reproduces in prod but never in staging.",
  },
  {
    id: "openai",
    org: "OpenAI / Anthropic",
    title: "`[DONE]` is a protocol, not a courtesy",
    body: "Clients cannot distinguish a finished stream from a dropped socket. A terminal sentinel frame plus a heartbeat is what makes retry logic safe on the client.",
  },
];

export const lessonMistakes = [
  {
    id: "gzip",
    title: "Global gzip middleware on event-stream routes",
    body: "Response compression accumulates a block before writing. Exclude `text/event-stream` at the middleware level, not per-route.",
  },
  {
    id: "drain",
    title: "Draining the generator to count tokens",
    body: "Any `list(...)` or `async for` wrapper that completes before returning turns the endpoint unary. Count tokens as you yield.",
  },
  {
    id: "heartbeat",
    title: "No heartbeat frame",
    body: "L7 load balancers close idle sockets at 30–60 s. A long prefill with no bytes on the wire reads as idle.",
  },
  {
    id: "length",
    title: "Setting Content-Length",
    body: "A fixed length forces the framework to buffer the full body. Let the transfer be chunked.",
  },
];

export const lessonTry = {
  goal: "Prove where your tokens stop.",
  steps: [
    "Curl the origin directly with `-N` and timestamp each line.",
    "Repeat through the internal router, then through the edge.",
    "The first hop where timestamps collapse into one instant is your buffer.",
  ],
  command: "curl -N https://origin.internal/v1/stream | ts '[%.T]'",
};

export const lessonPerformance = [
  { label: "p50 TTFT", value: "184 ms", note: "8B model, 512-token prompt, A100" },
  { label: "p95 TTFT", value: "412 ms", note: "under 64 concurrent streams" },
  { label: "TPOT", value: "22 ms/token", note: "continuous batching enabled" },
  { label: "Overhead", value: "+3.1 ms", note: "cost of per-token flush vs unary" },
];

export const lessonSummary = {
  takeaways: [
    "Streaming is a transport problem, not a model problem.",
    "Open the connection before the first token exists.",
    "Every intermediate buffer must be disabled explicitly.",
    "Measure TTFT from the client, never from the server.",
    "Heartbeats and a terminal frame make client retries safe.",
  ],
  nextLesson: { id: "lb", title: "Load balancing model replicas" },
  prevLesson: { id: "http2", title: "HTTP/2 vs gRPC streaming" },
  lab: { id: "sse-lab", title: "Lab · Build an unbuffered SSE proxy" },
  paper: { id: "vllm", title: "Efficient Memory Management for LLM Serving (vLLM)" },
};

export const lessonBookmarks = [
  { id: "b1", label: "Request path architecture", section: "architecture" },
  { id: "b2", label: "Heartbeat frame", section: "implementation" },
];

export const lessonNotes = [
  {
    id: "n1",
    body: "Check whether our edge strips X-Accel-Buffering before origin.",
    at: "2 h ago",
  },
  { id: "n2", body: "TPOT target for chat: < 25 ms/token.", at: "yesterday" },
];

export const lessonDock: Record<string, string[]> = {
  terminal: [
    "$ curl -N https://origin.internal/v1/stream | ts '[%.T]'",
    "[03:12:41.104] : open",
    "[03:12:41.288] data: Streaming",
    "[03:12:41.310] data:  is",
    "[03:12:41.332] data:  a",
    "[03:12:41.354] data:  transport",
    "[03:12:43.902] data: [DONE]",
  ],
  logs: [
    "INFO  router     stream.open route=/v1/stream replica=vllm-3",
    "DEBUG vllm-3     prefill tokens=512 t=161ms",
    "DEBUG vllm-3     first_flush t=184ms",
    "WARN  edge       upstream response not compressed (no-transform)",
    "INFO  router     stream.close duration=2.8s tokens=127",
  ],
  output: ["TTFT       184 ms", "TPOT        22 ms/token", "tokens     127", "duration   2.80 s"],
  tests: [
    "PASS  tests/test_stream.py::test_first_frame_is_comment",
    "PASS  tests/test_stream.py::test_no_content_length",
    "PASS  tests/test_stream.py::test_heartbeat_interval",
    "FAIL  tests/test_stream.py::test_edge_no_transform",
    "3 passed · 1 failed · 0.42s",
  ],
  network: [
    "POST /v1/stream            200  text/event-stream  chunked",
    "  transfer-encoding        chunked",
    "  cache-control            no-cache, no-transform",
    "  x-accel-buffering        no",
    "  time-to-first-byte       184 ms",
  ],
  profiler: [
    "queue_wait        11 ms   ▏",
    "prefill          161 ms   ████████████",
    "first_flush       12 ms   ▏",
    "decode/token      22 ms   ██",
  ],
};
