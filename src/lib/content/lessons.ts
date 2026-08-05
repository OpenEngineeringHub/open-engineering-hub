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
];

export const activeLesson = {
  id: "streaming",
  track: "Networking",
  chapter: "Chapter 3 · Transport",
  title: "Streaming tokens over SSE",
  readMinutes: 18,
  progress: 42,
  objective:
    "Deliver the first token in under 200 ms and keep every subsequent token flowing through proxies, compression layers and browsers without buffering.",
  toc: [
    { id: "why", label: "Why streaming changes the transport" },
    { id: "architecture", label: "Request path architecture" },
    { id: "implementation", label: "Server implementation" },
    { id: "check", label: "Check your understanding" },
    { id: "pitfalls", label: "Common mistakes" },
    { id: "performance", label: "Performance notes" },
  ],
  pipeline: ["client", "edge proxy", "router", "vLLM replica", "GPU"],
  serverCode = "",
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

export const lessonMath = "TTFT = queue_wait + prefill_time + first_flush\nTPOT ≈ (decode_steps × step_latency) / tokens";

export const lessonQuestions = [
  {
    id: "q1",
    prompt: "A client sees the whole response arrive at once after 4 s. Which layer is most likely at fault?",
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

export const lessonPerformance = [
  { label: "p50 TTFT", value: "184 ms", note: "8B model, 512-token prompt, A100" },
  { label: "p95 TTFT", value: "412 ms", note: "under 64 concurrent streams" },
  { label: "TPOT", value: "22 ms/token", note: "continuous batching enabled" },
  { label: "Overhead", value: "+3.1 ms", note: "cost of per-token flush vs unary" },
];
