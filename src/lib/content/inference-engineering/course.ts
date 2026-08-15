/**
 * Inference Engineering — Course Seed Data
 *
 * 4-chapter MVP content package. Engine is generic — this is just the first
 * content package. Add more courses by adding more files like this one.
 */

import type { Course } from "@/lib/types/course";

export const inferenceEngineeringCourse: Course = {
  id: "inference-engineering",
  title: "Inference Engineering",
  slug: "inference-engineering",
  tagline: "Build and optimize production LLM inference systems from scratch.",
  description:
    "Learn how a language model becomes a production system. From the raw forward pass to batching, KV cache, and latency optimization — you'll build every component yourself and understand why each decision matters at scale.",
  difficulty: "Intermediate",
  difficultyRange: "Beginner → Advanced",
  estimateHours: 40,
  whatYoullBuild: [
    "LLM serving HTTP endpoint",
    "KV cache system with eviction",
    "Continuous batching pipeline",
    "Latency benchmark suite",
    "Inference router (capstone)",
  ],
  pathSections: [
    {
      id: "setup",
      title: "00 Environment Setup",
      chapterIds: ["ch-00"],
    },
    {
      id: "foundations",
      title: "01 Foundations",
      chapterIds: ["ch-01", "ch-02"],
    },
    {
      id: "serving",
      title: "02 Serving",
      chapterIds: ["ch-03", "ch-04"],
    },
    {
      id: "memory",
      title: "03 Memory & KV Cache",
      chapterIds: [],
    },
    {
      id: "batching",
      title: "04 Batching",
      chapterIds: [],
    },
    {
      id: "optimization",
      title: "05 Optimization",
      chapterIds: [],
    },
    {
      id: "distributed",
      title: "06 Distributed Inference",
      chapterIds: [],
    },
    {
      id: "production",
      title: "07 Production Serving",
      chapterIds: [],
    },
    {
      id: "capstone",
      title: "08 Capstone",
      chapterIds: [],
    },
  ],
  tags: ["AI", "Systems", "Infrastructure"],
  published: true,

  chapters: [
    // ─── Chapter 1: What is LLM Inference? ─────────────────────────────────────
    {
      id: "ch-01",
      courseId: "inference-engineering",
      order: 1,
      title: "What is LLM Inference?",
      summary:
        "Understand what actually happens when you send a prompt — the full lifecycle from token to response.",
      objectives: [
        "Understand what inference means in the context of LLMs",
        "Trace the full request lifecycle: prompt → tokens → logits → response",
        "Distinguish between the prefill and decode phases",
        "Understand why TTFT and TPOT are the key latency metrics",
      ],
      estimateMinutes: 25,
      activities: [
        {
          id: "ch01-reading",
          chapterId: "ch-01",
          type: "reading",
          title: "What Happens When You Send a Prompt?",
          order: 1,
          required: true,
          xp: 10,
          estimateMinutes: 12,
          content: `## What Happens When You Send a Prompt?

When you type a message and press Enter, a chain of operations fires — most of which happen inside a GPU in under a second. Understanding this chain is the foundation of inference engineering.

### The Request Lifecycle

\`\`\`
User → HTTP Request → Tokenization → Prefill → Decode → Detokenize → Response
\`\`\`

**Step 1: Tokenization**

Your text is broken into tokens. "Hello world" might become \`[15496, 995]\`. The model never sees characters — only token IDs mapped to vectors in an embedding table.

**Step 2: Prefill (the expensive part)**

All input tokens are processed in parallel in a single forward pass. This computes attention across every input token simultaneously. The output: a probability distribution over the next token.

This is why a 1-token prompt and a 1000-token prompt feel almost the same speed — GPUs are massively parallel.

**Step 3: Decode (the slow part)**

Now the model generates one token at a time. Each new token is fed back as input, and the model runs another forward pass. This repeats until it hits a stop token or the max length.

This is inherently sequential — you can't generate token 5 without token 4.

**Step 4: Detokenization**

Token IDs → text. Streamed back to the user as they arrive.

---

### The Two Latency Metrics That Matter

**TTFT — Time to First Token**
How long from request to first byte? This is what the user *feels*. Dominated by prefill time and network latency.

**TPOT — Time Per Output Token**
How fast does each subsequent token arrive? This determines whether the stream feels "smooth." Dominated by decode speed.

A production system optimizes both independently.

---

### Why This Matters for Engineering

The prefill vs decode split is why batching is complex. You can batch prefill across requests easily. Batching decode is harder — each request is at a different position in its sequence.

Every major optimization in inference engineering (KV cache, speculative decoding, continuous batching) exists to address some inefficiency in this core loop.

---

### Key Terms

| Term | Definition |
|------|-----------|
| Token | Basic unit of text. ~0.75 words on average. |
| Logits | Raw unnormalized scores over the vocabulary |
| Prefill | Single forward pass over all input tokens |
| Decode | Autoregressive per-token generation |
| TTFT | Time to first token |
| TPOT | Time per output token |
`,
        },
        {
          id: "ch01-video",
          chapterId: "ch-01",
          type: "video",
          title: "LLM Inference Explained",
          order: 2,
          required: false,
          xp: 15,
          estimateMinutes: 8,
          videoUrl: "https://www.youtube.com/embed/zjkBMFhNj_g",
          durationMinutes: 8,
          description:
            "Visual walkthrough of the LLM inference pipeline — tokens, attention, and the decode loop.",
        },
        {
          id: "ch01-quiz",
          chapterId: "ch-01",
          type: "quiz",
          title: "Inference Basics — Check Your Understanding",
          order: 3,
          required: true,
          xp: 30,
          estimateMinutes: 5,
          passThreshold: 0.6,
          questions: [
            {
              id: "q1",
              text: "What is TTFT?",
              options: [
                "Time to First Token — latency from request to first output byte",
                "Total Tokens For Training — number of training tokens",
                "Time to Final Token — total generation time",
                "Transfer Time For Text — network transmission metric",
              ],
              correctIndex: 0,
              explanation:
                "TTFT (Time to First Token) measures how long the user waits before the first token appears. It's dominated by the prefill phase.",
            },
            {
              id: "q2",
              text: "What happens during the prefill phase?",
              options: [
                "Tokens are generated one at a time sequentially",
                "All input tokens are processed in parallel in a single forward pass",
                "The model loads weights from disk into GPU memory",
                "Tokenization converts text to token IDs",
              ],
              correctIndex: 1,
              explanation:
                "Prefill processes all input tokens in parallel — this is why GPUs excel here. The single forward pass computes attention across all input tokens simultaneously.",
            },
            {
              id: "q3",
              text: "Why is the decode phase inherently sequential?",
              options: [
                "Because GPUs can only process one operation at a time",
                "Because each generated token depends on all previous tokens",
                "Because the tokenizer processes one character at a time",
                "Because HTTP streaming requires sequential delivery",
              ],
              correctIndex: 1,
              explanation:
                "Each token must be generated before it can be used as input for the next token. This is the autoregressive property of decoder-only transformers.",
            },
            {
              id: "q4",
              text: "Which statement about tokenization is correct?",
              options: [
                "The model processes raw characters directly",
                "One token always equals exactly one word",
                "The model sees token IDs mapped to embedding vectors, not raw text",
                "Tokenization happens on the GPU during inference",
              ],
              correctIndex: 2,
              explanation:
                "The model never sees raw text. Text is converted to token IDs, which are mapped to learned embedding vectors before the forward pass.",
            },
            {
              id: "q5",
              text: "A user sends a 1000-token prompt. Compared to a 1-token prompt, the prefill phase will be:",
              options: [
                "1000x slower, because there are 1000x more tokens",
                "Slightly slower, because GPUs process tokens in parallel",
                "Identical in speed, because batch size is always 1",
                "Faster, because longer prompts have better GPU utilization",
              ],
              correctIndex: 1,
              explanation:
                "GPUs are massively parallel — they process all input tokens simultaneously during prefill. A longer prompt uses more GPU compute, but the wall-clock time increases much less than linearly.",
            },
          ],
        },
      ],
    },

    // ─── Chapter 2: How a Model Generates Tokens ────────────────────────────────
    {
      id: "ch-02",
      courseId: "inference-engineering",
      order: 2,
      title: "How a Model Generates Tokens",
      summary:
        "Go deeper into the decode loop — sampling, temperature, and why KV cache makes decode feasible.",
      objectives: [
        "Understand autoregressive generation in detail",
        "Learn about sampling strategies: greedy, top-k, top-p",
        "Understand why KV cache is essential for decode performance",
        "Know what memory pressure looks like in practice",
      ],
      estimateMinutes: 30,
      activities: [
        {
          id: "ch02-reading",
          chapterId: "ch-02",
          type: "reading",
          title: "The Decode Loop — Sampling and Memory",
          order: 1,
          required: true,
          xp: 10,
          estimateMinutes: 15,
          content: `## The Decode Loop — Sampling and Memory

After prefill, the model enters the decode loop. This is where most inference latency lives, and where most optimizations have the highest leverage.

### Autoregressive Generation

The model generates one token per forward pass. At each step:

1. The current token is embedded into a vector
2. Attention is computed over the current token **and all previous tokens**
3. A new hidden state is produced
4. A linear head maps it to logits over the vocabulary (~50k entries)
5. A token is sampled from the distribution

This repeats until a stop condition (\`[EOS]\` token, max length, or stop string).

---

### Why Recomputing Attention Is Wasteful

At decode step N, we need attention over all N previous tokens. But we computed attention over tokens 1..N-1 at step N-1. Why recompute?

We don't — that's the KV Cache.

**KV Cache**: At each decode step, we store the Key and Value tensors produced by each attention layer. At the next step, we reuse them. Only the new token's K/V needs to be computed fresh.

\`\`\`
Step 1: compute K₁, V₁ — cache them
Step 2: reuse K₁,V₁; compute K₂, V₂ — cache them  
Step 3: reuse K₁,V₁,K₂,V₂; compute K₃, V₃ — cache them
...
\`\`\`

Without KV cache, a 1000-token sequence would require O(N²) attention operations. With it: O(N).

---

### Sampling Strategies

Given logits over 50k vocabulary items, how do you pick the next token?

**Greedy (temperature=0)**
Pick the highest-probability token every time. Deterministic but tends to produce repetitive, boring text.

**Temperature scaling**
Divide logits by temperature T before softmax. T > 1 flattens the distribution (more random). T < 1 sharpens it (more deterministic).

**Top-k sampling**
Only sample from the top-k tokens. Prevents the model from picking extremely unlikely tokens.

**Top-p (nucleus) sampling**
Sample from the smallest set of tokens whose cumulative probability exceeds p. Adapts dynamically — uses fewer tokens when the distribution is peaked.

Most production systems use top-p + temperature together.

---

### Memory Pressure

The KV cache is large:

\`\`\`
KV cache size = 2 × num_layers × num_heads × head_dim × seq_len × dtype_bytes
\`\`\`

For a 70B model with 80 layers, 64 heads, 128 head_dim, BF16:

\`\`\`
= 2 × 80 × 64 × 128 × seq_len × 2 bytes
= ~2.6 GB per 1k tokens of sequence
\`\`\`

A 4096-token context → ~10 GB KV cache. For 8 concurrent requests → ~80 GB.

This is why memory management is central to inference engineering. KV cache competes with model weights for GPU memory. You can't serve more requests than you have KV cache capacity.

---

### Key Takeaways

- KV cache makes autoregressive decode memory-bound, not compute-bound
- Larger batch sizes amortize memory bandwidth but increase TPOT
- Memory pressure is the primary constraint on throughput
- Every major inference system (vLLM, TensorRT-LLM, SGLang) has a custom KV cache manager
`,
        },
        {
          id: "ch02-quiz",
          chapterId: "ch-02",
          type: "quiz",
          title: "Token Generation — Check Your Understanding",
          order: 2,
          required: true,
          xp: 30,
          estimateMinutes: 5,
          passThreshold: 0.6,
          questions: [
            {
              id: "q1",
              text: "What does the KV cache store?",
              options: [
                "The model weights for each layer",
                "Key and Value tensors from previous decode steps",
                "The output logits from each forward pass",
                "The tokenized input prompt",
              ],
              correctIndex: 1,
              explanation:
                "The KV cache stores Key and Value attention tensors from previous decode steps so they don't need to be recomputed. Only the new token's K/V is computed fresh each step.",
            },
            {
              id: "q2",
              text: "Without a KV cache, the attention complexity of a 1000-token decode is:",
              options: ["O(1)", "O(N)", "O(N²)", "O(log N)"],
              correctIndex: 2,
              explanation:
                "Without KV cache, each step N requires attending over all N previous tokens. Summing 1+2+...+N = O(N²) total operations.",
            },
            {
              id: "q3",
              text: "What does increasing temperature do to the output distribution?",
              options: [
                "Makes the model faster by reducing computation",
                "Flattens the distribution, making outputs more random",
                "Sharpens the distribution, making outputs more deterministic",
                "Reduces the vocabulary size",
              ],
              correctIndex: 1,
              explanation:
                "Temperature T > 1 divides logits before softmax, which flattens the probability distribution. This increases randomness and diversity in outputs.",
            },
            {
              id: "q4",
              text: "Why does KV cache make decode memory-bound rather than compute-bound?",
              options: [
                "Because cached tensors must be loaded from GPU memory each step",
                "Because the model weights are stored in CPU RAM",
                "Because temperature scaling requires additional matrix operations",
                "Because top-p sampling requires sorting the full vocabulary",
              ],
              correctIndex: 0,
              explanation:
                "Each decode step must load the entire KV cache from GPU memory (HBM). With a large cache, memory bandwidth — not FLOPS — becomes the bottleneck.",
            },
            {
              id: "q5",
              text: "A 70B model serves 8 concurrent requests with 4096-token contexts. Approximately how much GPU memory does the KV cache need?",
              options: ["~1 GB", "~10 GB", "~80 GB", "~800 GB"],
              correctIndex: 2,
              explanation:
                "~10 GB per 1k tokens × 4 = ~40 GB per request × ... wait, the reading says ~10 GB per 4096-token context, × 8 requests = ~80 GB.",
            },
          ],
        },
      ],
    },

    // ─── Chapter 3: Deploy Your First LLM ──────────────────────────────────────
    {
      id: "ch-03",
      courseId: "inference-engineering",
      order: 3,
      title: "Deploy Your First LLM",
      summary:
        "Get a model running behind an HTTP endpoint. Understand the serving stack and measure your first TTFT.",
      objectives: [
        "Set up a local LLM serving environment",
        "Run inference via HTTP API",
        "Measure TTFT and TPOT for your first request",
        "Understand what happens inside the serving stack",
      ],
      estimateMinutes: 45,
      activities: [
        {
          id: "ch03-reading",
          chapterId: "ch-03",
          type: "reading",
          title: "The Serving Stack",
          order: 1,
          required: true,
          xp: 10,
          estimateMinutes: 10,
          content: `## The Serving Stack

Running a model locally and serving it at scale are very different problems. This chapter bridges the gap.

### What a Serving System Does

A production LLM server is not just \`model.generate()\`. It:

- **Accepts HTTP requests** from multiple concurrent clients
- **Queues and schedules** requests for efficient batching
- **Manages GPU memory** — weights, KV cache, activations
- **Streams tokens** back to clients as they're generated
- **Handles errors** — OOM, timeout, malformed input

### vLLM — The De Facto Standard

vLLM is the most widely used open-source LLM serving engine. Key features:

- **PagedAttention**: KV cache management inspired by OS virtual memory
- **Continuous batching**: Requests join/leave the batch dynamically
- **OpenAI-compatible API**: Drop-in replacement for the OpenAI API

### The OpenAI-Compatible API

\`\`\`bash
POST /v1/chat/completions

{
  "model": "meta-llama/Llama-3.1-8B-Instruct",
  "messages": [{"role": "user", "content": "Explain KV cache"}],
  "stream": true,
  "max_tokens": 512
}
\`\`\`

Streaming response: Server-Sent Events (SSE), one chunk per token.

### Quantization for Local Deployment

Full precision (BF16) 8B model ≈ 16 GB VRAM. Most consumer GPUs can't run this.

Solutions:
- **INT8**: Half the memory, minimal quality loss
- **INT4/GPTQ/AWQ**: Quarter memory, more quality trade-off
- **GGUF (llama.cpp)**: CPU-friendly quantization, runs on MacBook

For this lab, we'll use a 4-bit quantized 8B model (~4.5 GB).

### What You'll Run

\`\`\`
Request → vLLM HTTP server → PagedAttention scheduler → GPU → Stream response
\`\`\`

You'll measure:
- Cold start time (model load)
- TTFT (prefill latency)
- TPOT (per-token latency)
- Throughput at different batch sizes
`,
        },
        {
          id: "ch03-lab",
          chapterId: "ch-03",
          type: "lab",
          title: "Deploy and Benchmark a Local LLM",
          order: 2,
          required: true,
          xp: 100,
          estimateMinutes: 25,
          oehTaskId: "ie-ch03-lab-001",
          mission:
            "Get a quantized LLM running behind an HTTP endpoint, send your first inference request, and measure TTFT and TPOT.",
          setup: `## Lab Setup

This lab uses **Ollama** — the simplest way to run a local LLM with an OpenAI-compatible API.

### Prerequisites
- 8 GB RAM minimum (16 GB recommended)
- macOS, Linux, or Windows with WSL2

### Install Ollama

\`\`\`bash
# macOS / Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows: download from https://ollama.ai
\`\`\`

### Pull a model

\`\`\`bash
ollama pull llama3.2:3b
\`\`\`

This downloads a ~2 GB 4-bit quantized model.

### Verify it's running

\`\`\`bash
ollama serve  # starts the server on :11434
curl http://localhost:11434/api/tags  # should list your models
\`\`\``,
          tasks: [
            {
              id: "task-1",
              title: "Install Ollama and pull llama3.2:3b",
              description:
                "Install Ollama on your machine and download the llama3.2:3b model. Run the pull command and wait for it to complete (~2 GB download).",
              concept: "Local LLM deployment with quantized models",
              commands: [
                "curl -fsSL https://ollama.ai/install.sh | sh",
                "ollama pull llama3.2:3b",
                "ollama list",
              ],
              hints: [
                "Ollama is a runtime that downloads and serves quantized GGUF models. The 3b model is ~2 GB — run `ollama pull llama3.2:3b` and wait for 100%.",
                "On Windows, download the installer from ollama.ai directly. On Mac/Linux, the curl command handles everything. After installing, run `ollama list` — you should see llama3.2:3b in the output.",
                "Full solution: `curl -fsSL https://ollama.ai/install.sh | sh && ollama pull llama3.2:3b` — then verify with `ollama list | grep llama3.2`",
              ],
              verificationChecks: [
                {
                  id: "check-ollama-installed",
                  label: "Ollama CLI available",
                  description: "ollama binary found in PATH",
                  verificationType: "command_match",
                  expectedPattern: "ollama",
                  successEvidence: "Ollama v0.x.x detected",
                  failureHint: "Install Ollama from ollama.ai — run the install script or download the app.",
                  simulatedDurationMs: 800,
                },
                {
                  id: "check-model-downloaded",
                  label: "llama3.2:3b model downloaded",
                  description: "Model present in ollama model store",
                  verificationType: "command_match",
                  expectedPattern: "llama3.2",
                  successEvidence: "llama3.2:3b — 2.0 GB, quantization: Q4_0",
                  failureHint: "Run `ollama pull llama3.2:3b` and wait for the download to complete. Check with `ollama list`.",
                  simulatedDurationMs: 1200,
                },
              ],
            },
            {
              id: "task-2",
              title: "Start Ollama server and send inference request",
              description:
                "Start the Ollama server and send your first HTTP inference request. Use curl to call the API and observe the JSON response.",
              concept: "HTTP inference API and non-streaming responses",
              commands: [
                "ollama serve",
                'curl http://localhost:11434/api/generate -d \'{"model":"llama3.2:3b","prompt":"What is KV cache in one sentence?","stream":false}\'',
                "curl http://localhost:11434/api/tags",
              ],
              hints: [
                "Ollama exposes an HTTP API on port 11434. Run `ollama serve` in one terminal, then send a curl request in another. The `/api/generate` endpoint takes a JSON body.",
                "The response will be a JSON object with a `response` field containing the model's output. The `total_duration` field shows how long inference took in nanoseconds (divide by 1e9 for seconds).",
                "Full command: `curl http://localhost:11434/api/generate -d '{\"model\":\"llama3.2:3b\",\"prompt\":\"What is KV cache?\",\"stream\":false}' | python3 -m json.tool`",
              ],
              verificationChecks: [
                {
                  id: "check-server-running",
                  label: "Ollama HTTP server responding",
                  description: "GET http://localhost:11434 returns 200",
                  verificationType: "http_check",
                  targetUrl: "http://localhost:11434",
                  successEvidence: "HTTP 200 — Ollama server is running on :11434",
                  failureHint: "Run `ollama serve` in a terminal (keep it running). The server starts on port 11434.",
                  simulatedDurationMs: 600,
                },
                {
                  id: "check-model-tags",
                  label: "Model available via API",
                  description: "GET /api/tags returns llama3.2:3b",
                  verificationType: "http_check",
                  targetUrl: "http://localhost:11434/api/tags",
                  successEvidence: "llama3.2:3b listed in available models",
                  failureHint: "Call `curl http://localhost:11434/api/tags` — the model must appear before you can send requests.",
                  simulatedDurationMs: 700,
                },
                {
                  id: "check-inference-works",
                  label: "Inference request succeeds",
                  description: "POST /api/generate returns a valid response",
                  verificationType: "http_check",
                  targetUrl: "http://localhost:11434/api/generate",
                  successEvidence: "response field present, done: true",
                  failureHint: "Check your JSON syntax. Ensure stream is false and model name exactly matches `llama3.2:3b`.",
                  simulatedDurationMs: 2400,
                },
              ],
            },
            {
              id: "task-3",
              title: "Measure TTFT with streaming",
              description:
                "Send a streaming inference request and measure Time to First Token (TTFT). You need to record the timestamp before sending and the timestamp when you see the first token arrive.",
              concept: "TTFT measurement — the most important inference latency metric",
              commands: [
                "# Method 1: Use time + streaming",
                'time curl -N http://localhost:11434/api/generate -d \'{"model":"llama3.2:3b","prompt":"Explain LLM inference in 2 sentences","stream":true}\'',
                "",
                "# Method 2: Python benchmark (more precise)",
                `python3 -c "
import time, requests, json
start = time.time()
r = requests.post('http://localhost:11434/api/generate',
  json={'model':'llama3.2:3b','prompt':'Explain inference','stream':True},
  stream=True)
ttft = None
for line in r.iter_lines():
  if line:
    d = json.loads(line)
    if ttft is None and d.get('response'):
      ttft = (time.time()-start)*1000
      print(f'TTFT: {ttft:.0f}ms')
      break
print(f'TTFT: {ttft:.0f}ms')"`,
              ],
              hints: [
                "TTFT = time from sending request to receiving the FIRST token. With `stream:true`, Ollama sends tokens as they're generated via NDJSON. Record `time.time()` before the request and again when you see the first non-empty `response` field.",
                "Use `requests.post(..., stream=True)` in Python and iterate `r.iter_lines()`. When `json.loads(line)['response']` is non-empty for the first time, that's your TTFT. Typical values: 300–2000ms depending on your hardware.",
                "Here's the complete benchmark script — run it and note your TTFT number, you'll need it for the project submission.",
              ],
              verificationChecks: [
                {
                  id: "check-streaming-works",
                  label: "Streaming response enabled",
                  description: "POST /api/generate with stream:true returns chunked response",
                  verificationType: "http_check",
                  targetUrl: "http://localhost:11434/api/generate",
                  successEvidence: "Multiple JSON chunks received, streaming confirmed",
                  failureHint: "Set `stream: true` in your request JSON. The response should come as multiple lines of NDJSON.",
                  simulatedDurationMs: 1800,
                },
                {
                  id: "check-ttft-recorded",
                  label: "TTFT measurement obtained",
                  description: "A TTFT value in milliseconds was recorded",
                  verificationType: "output_check",
                  expectedPattern: "TTFT: \\d+ms",
                  successEvidence: "TTFT recorded — ready for project documentation",
                  failureHint: "Run the Python snippet above. It will print `TTFT: Xms`. Record this number — you'll document it in the Chapter 4 project.",
                  simulatedDurationMs: 900,
                },
              ],
            },
          ],
        },
      ],
    },

    // ─── Chapter 4: Build a Basic Inference Endpoint ─────────────────────────────
    {
      id: "ch-04",
      courseId: "inference-engineering",
      order: 4,
      title: "Build a Basic Inference Endpoint",
      summary:
        "Design and submit your first inference serving project — a simple HTTP wrapper around a local model.",
      objectives: [
        "Design a clean HTTP API for LLM inference",
        "Handle streaming responses correctly",
        "Add basic error handling and timeouts",
        "Document your endpoint for others to use",
      ],
      estimateMinutes: 60,
      activities: [
        {
          id: "ch04-reading",
          chapterId: "ch-04",
          type: "reading",
          title: "Designing Your Inference Endpoint",
          order: 1,
          required: true,
          xp: 10,
          estimateMinutes: 8,
          content: `## Designing Your Inference Endpoint

Before you build, design. A well-designed inference API is the difference between a toy and a production system.

### What Makes a Good Inference API?

**1. OpenAI-compatible by default**

Don't invent your own schema. Use the OpenAI chat completions format:

\`\`\`json
POST /v1/chat/completions
{
  "model": "string",
  "messages": [{"role": "user", "content": "string"}],
  "max_tokens": 512,
  "temperature": 0.7,
  "stream": false
}
\`\`\`

This means every client that works with OpenAI works with your server too.

**2. Streaming support**

Users notice streaming. An endpoint that returns the full response after 10 seconds feels slow. The same content streamed token-by-token feels fast.

Use Server-Sent Events (SSE):

\`\`\`
data: {"choices": [{"delta": {"content": "Hello"}}]}
data: {"choices": [{"delta": {"content": " world"}}]}
data: [DONE]
\`\`\`

**3. Error handling**

Handle these cases explicitly:
- Model not loaded (503)
- Request too long (400 with clear message)
- Timeout (504)
- Out of memory (503 with retry-after)

**4. Health endpoint**

\`\`\`
GET /health → {"status": "ok", "model": "llama3.2:3b", "loaded": true}
\`\`\`

### What You'll Build

A Python FastAPI wrapper around Ollama that:

1. Accepts OpenAI-compatible requests
2. Forwards to Ollama
3. Streams the response back
4. Adds basic error handling
5. Exposes a \`/health\` endpoint

This is the foundation of every LLM serving system you'll build in this course.

---

### Project Requirements

Your submission must include:

\`\`\`
inference-endpoint/
  app.py            ← FastAPI app
  README.md         ← Setup + usage instructions
  requirements.txt  ← Dependencies
\`\`\`

The README must show:
- How to install dependencies
- How to start the server
- An example \`curl\` request showing streaming output
- Your measured TTFT from Chapter 3's lab
`,
        },
        {
          id: "ch04-project",
          chapterId: "ch-04",
          type: "project",
          title: "Build Your Inference Endpoint",
          order: 2,
          required: true,
          xp: 250,
          estimateMinutes: 50,
          oehTaskId: "ie-ch04-prj-001",
          description: `Build a production-quality HTTP inference endpoint that wraps a local LLM. This is your first real deliverable — the foundation of the inference engineering you'll do throughout this course.`,
          requirements: [
            "POST /v1/chat/completions — OpenAI-compatible request/response format",
            "Streaming support via Server-Sent Events (stream: true)",
            "GET /health endpoint returning model status",
            "Basic error handling: 400 for invalid input, 503 for model unavailable, 504 for timeout",
            "README.md with setup instructions and example curl request",
            "Your measured TTFT from the previous lab documented in the README",
          ],
          requirementChecks: [
            {
              id: "rc-api-endpoint",
              label: "POST /v1/chat/completions works",
              description: "The endpoint accepts OpenAI-compatible JSON and returns a valid completion",
              category: "functionality",
              points: 20,
              visibleTest: "POST /v1/chat/completions with valid message → 200 response",
              passCriteria: "Response contains choices[0].message.content",
              required: true,
            },
            {
              id: "rc-streaming",
              label: "Streaming via SSE",
              description: "stream:true returns Server-Sent Events with delta chunks",
              category: "functionality",
              points: 15,
              visibleTest: "POST with stream:true → chunked SSE response",
              passCriteria: "data: {...} chunks followed by data: [DONE]",
              required: true,
            },
            {
              id: "rc-health",
              label: "GET /health endpoint",
              description: "Returns model status as JSON",
              category: "functionality",
              points: 10,
              visibleTest: "GET /health → {status: 'ok', model: '...'}",
              passCriteria: "Status 200 with JSON body containing status and model fields",
              required: true,
            },
            {
              id: "rc-error-handling",
              label: "Error handling (400/503/504)",
              description: "Returns appropriate HTTP error codes for bad input and unavailability",
              category: "functionality",
              points: 10,
              visibleTest: "Invalid JSON → 400, missing model → 503",
              passCriteria: "Error responses include error.message field",
              required: true,
            },
            {
              id: "rc-readme",
              label: "README.md with TTFT",
              description: "README includes setup instructions and your measured TTFT",
              category: "documentation",
              points: 10,
              visibleTest: "README.md exists with install and usage sections",
              passCriteria: "README has install steps, example curl, and TTFT value",
              required: true,
            },
            {
              id: "rc-requirements-txt",
              label: "requirements.txt present",
              description: "Dependency file present for reproducibility",
              category: "engineering",
              points: 5,
              visibleTest: "requirements.txt or pyproject.toml exists",
              passCriteria: "Contains fastapi/flask + requests/httpx",
              required: true,
            },
            {
              id: "rc-hidden-invalid-json",
              label: "[Hidden] Malformed request handling",
              description: "Server handles malformed JSON without crashing",
              category: "engineering",
              points: 10,
              visibleTest: "Hidden: sends broken JSON",
              passCriteria: "Returns 400, server keeps running",
              required: false,
            },
            {
              id: "rc-hidden-concurrent",
              label: "[Hidden] Concurrent requests",
              description: "Server handles multiple simultaneous requests",
              category: "performance",
              points: 10,
              visibleTest: "Hidden: 5 simultaneous requests",
              passCriteria: "All complete, no 500 errors",
              required: false,
            },
            {
              id: "rc-hidden-security",
              label: "[Hidden] No secrets in repo",
              description: "No API keys or credentials committed",
              category: "security",
              points: 10,
              visibleTest: "Hidden: scans for secret patterns",
              passCriteria: "No hardcoded tokens or keys found",
              required: false,
            },
          ],
          deliverables: [
            "app.py — FastAPI/Flask server code",
            "README.md — Setup instructions + TTFT measurement",
            "requirements.txt — Python dependencies",
            "GitHub repository URL",
          ],
          submissionInstructions: `Submit a GitHub repository URL containing your inference endpoint code.

Your repo must contain:
- \`app.py\` (or equivalent) with the FastAPI/Flask server code
- \`README.md\` with setup instructions and your TTFT measurement
- \`requirements.txt\` with dependencies

Paste your GitHub URL below along with a brief description of any interesting design decisions you made.`,
        },
      ],
    },
  ],
};

/** All published courses — add new courses here as they're created */
export const allCourses = [inferenceEngineeringCourse];

/** Look up a course by ID */
export function getCourseById(id: string) {
  return allCourses.find((c) => c.id === id);
}

/** Look up a chapter by ID across all courses */
export function getChapterById(chapterId: string) {
  for (const course of allCourses) {
    const chapter = course.chapters.find((ch) => ch.id === chapterId);
    if (chapter) return { chapter, course };
  }
  return null;
}

/** Look up an activity by ID across all courses */
export function getActivityById(activityId: string) {
  for (const course of allCourses) {
    for (const chapter of course.chapters) {
      const activity = chapter.activities.find((a) => a.id === activityId);
      if (activity) return { activity, chapter, course };
    }
  }
  return null;
}
