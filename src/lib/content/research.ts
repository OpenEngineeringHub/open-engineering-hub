export type Paper = {
  id: string;
  title: string;
  authors: string;
  venue: string;
  year: number;
  collection: string;
  tags: string[];
  minutes: number;
  saved: boolean;
  trending: boolean;
  abstract: string;
  keyIdeas: string[];
  math: string;
  implementation: string[];
  implications: string[];
  references: string[];
  repos: { label: string; url: string }[];
  relatedProjects: string[];
  highlights: string[];
  notes: string;
};

export const collections = [
  "All papers",
  "Serving systems",
  "Attention kernels",
  "Quantization",
  "Distributed training",
  "Scheduling",
];

export const papers: Paper[] = [
  {
    id: "paged-attention",
    title: "Efficient Memory Management for LLM Serving with PagedAttention",
    authors: "Kwon, Li, Zhuang, Sheng, Zheng et al.",
    venue: "SOSP",
    year: 2023,
    collection: "Serving systems",
    tags: ["kv-cache", "serving", "memory"],
    minutes: 28,
    saved: true,
    trending: true,
    abstract:
      "LLM serving throughput is bounded by KV cache memory, which is allocated contiguously per request and wastes 60–80% of capacity to internal and external fragmentation. PagedAttention borrows virtual memory paging: the KV cache is split into fixed-size blocks that can live anywhere in GPU memory, enabling near-zero waste, copy-on-write sharing for beam search and parallel sampling, and 2–4× higher throughput at the same latency.",
    keyIdeas: [
      "KV cache is a memory allocator problem, not a model problem",
      "Fixed 16-token blocks with an indirection table remove fragmentation",
      "Copy-on-write blocks let sampled sequences share their prompt prefix",
      "Preemption becomes cheap: evict blocks, recompute or swap",
    ],
    math: "kv_bytes_per_token = 2 · L · H_kv · d_head · dtype\nblocks_needed = ceil(seq_len / block_size)\nwaste ≈ block_size / 2 tokens per sequence",
    implementation: [
      "Block size 16 is the sweet spot: smaller raises index overhead, larger reintroduces waste.",
      "The attention kernel must gather K/V through the block table — this is why vLLM ships a custom kernel.",
      "Prefix caching falls out for free when identical prompt blocks hash to the same physical block.",
    ],
    implications: [
      "Capacity planning shifts from sequence count to block count",
      "A preemption metric becomes the primary serving SLO alarm",
      "System prompts should be identical byte-for-byte to hit prefix cache",
    ],
    references: [
      "Orca: A Distributed Serving System for Transformer-Based Generative Models (OSDI'22)",
      "FlashAttention: Fast and Memory-Efficient Exact Attention (2022)",
    ],
    repos: [{ label: "vllm-project/vllm", url: "https://github.com/vllm-project/vllm" }],
    relatedProjects: ["kv-cache-explorer", "latency-aware-router"],
    highlights: [
      '"Existing systems waste 60%–80% of memory due to fragmentation and over-reservation."',
      '"PagedAttention achieves near-zero waste in KV cache memory."',
    ],
    notes:
      "Directly applicable to the KV sizing lab: block count, not GB, is the number to watch in the vLLM startup log.",
  },
  {
    id: "flash-attention-2",
    title: "FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning",
    authors: "Tri Dao",
    venue: "arXiv",
    year: 2023,
    collection: "Attention kernels",
    tags: ["cuda", "attention", "kernels"],
    minutes: 34,
    saved: true,
    trending: true,
    abstract:
      "FlashAttention-2 reworks the tiling and work partitioning of exact attention to reduce non-matmul FLOPs, parallelise across the sequence dimension, and cut shared-memory traffic between warps, reaching roughly 70% of A100 peak throughput — about 2× FlashAttention-1.",
    keyIdeas: [
      "Non-matmul FLOPs are disproportionately expensive on tensor-core GPUs",
      "Parallelise over sequence length, not just batch and heads",
      "Split work across warps to avoid shared-memory round trips",
    ],
    math: "O = softmax(QKᵀ / √d) V\nonline softmax: m_i = max(m_{i-1}, rowmax(S_i)),  ℓ_i = e^{m_{i-1}-m_i} ℓ_{i-1} + rowsum(e^{S_i-m_i})",
    implementation: [
      "Keep the running max and sum in registers; never materialise the S matrix.",
      "Causal masking should skip whole blocks, not mask element-wise.",
      "Head dim 128 with 128×128 tiles maps cleanly onto A100 SM shared memory.",
    ],
    implications: [
      "Prefill becomes compute bound again, shifting the bottleneck to decode",
      "Long-context serving costs scale linearly in memory, quadratically in prefill time",
    ],
    references: [
      "Self-attention Does Not Need O(n²) Memory (2021)",
      "Online normalizer calculation for softmax (2018)",
    ],
    repos: [
      { label: "Dao-AILab/flash-attention", url: "https://github.com/Dao-AILab/flash-attention" },
    ],
    relatedProjects: ["fused-attention-kernel"],
    highlights: ['"Reaching 50-73% of the theoretical maximum FLOPs/s on A100."'],
    notes: "Read alongside the Nsight profiling lab — the occupancy story is the whole point.",
  },
  {
    id: "spec-decoding",
    title: "Fast Inference from Transformers via Speculative Decoding",
    authors: "Leviathan, Kalman, Matias",
    venue: "ICML",
    year: 2023,
    collection: "Serving systems",
    tags: ["decoding", "latency"],
    minutes: 22,
    saved: false,
    trending: true,
    abstract:
      "A small draft model proposes k tokens; the target model verifies them in a single forward pass and accepts the longest prefix consistent with its own distribution. Output distribution is provably unchanged while wall-clock latency drops 2–3×.",
    keyIdeas: [
      "Decode is memory bound, so verifying k tokens costs almost the same as one",
      "Rejection sampling keeps the target distribution exact",
      "Acceptance rate, not draft size, determines the speedup",
    ],
    math: "E[accepted] = (1 − αᵏ⁺¹) / (1 − α)\nspeedup ≈ E[accepted] / (1 + c·k),  α = acceptance rate",
    implementation: [
      "Draft models around 1/10 the target size hit the best latency/accept tradeoff.",
      "Batch the verification pass with regular decode work or you lose the win.",
      "Track acceptance rate per prompt family — code and prose behave very differently.",
    ],
    implications: [
      "Latency SLOs can be met without quantizing the target model",
      "Two models in memory shrinks the KV budget — plan capacity together",
    ],
    references: ["Blockwise Parallel Decoding (2018)", "Medusa: Multiple Decoding Heads (2024)"],
    repos: [
      { label: "vllm-project/vllm — spec decode", url: "https://github.com/vllm-project/vllm" },
    ],
    relatedProjects: ["latency-aware-router"],
    highlights: ['"2X-3X faster inference without any change to the outputs."'],
    notes: "Blocked on the speculative decoding lab; needs a GPU with room for both models.",
  },
  {
    id: "bbr",
    title: "BBR: Congestion-Based Congestion Control",
    authors: "Cardwell, Cheng, Gunn, Yeganeh, Jacobson",
    venue: "ACM Queue",
    year: 2016,
    collection: "Scheduling",
    tags: ["networking", "tcp", "latency"],
    minutes: 19,
    saved: false,
    trending: false,
    abstract:
      "Loss-based congestion control fills buffers and inflates latency. BBR models bottleneck bandwidth and round-trip propagation time directly, pacing at the estimated bandwidth and keeping queues short — dramatically better tail latency on lossy paths.",
    keyIdeas: [
      "Loss is a poor congestion signal on modern networks",
      "Estimate BtlBw and RTprop, then pace to their product",
      "Short queues mean predictable p99, which is what streaming needs",
    ],
    math: "BDP = BtlBw × RTprop\ncwnd = cwnd_gain × BDP",
    implementation: [
      "Enable with `sysctl net.ipv4.tcp_congestion_control=bbr` plus fq qdisc.",
      "Measure with netem-injected loss before and after — the difference shows up at p99, not p50.",
    ],
    implications: [
      "Token streams over lossy mobile links stay smooth",
      "Edge proxies benefit more than intra-cluster hops",
    ],
    references: ["CoDel: Controlling Queue Delay (2012)"],
    repos: [{ label: "google/bbr", url: "https://github.com/google/bbr" }],
    relatedProjects: ["latency-aware-router"],
    highlights: ['"Queues are for absorbing bursts, not for holding data."'],
    notes: "Pairs with the bufferbloat lesson in Networking chapter 3.",
  },
  {
    id: "borg",
    title: "Large-scale cluster management at Google with Borg",
    authors: "Verma, Pedrosa, Korupolu, Oppenheimer, Tune, Wilkes",
    venue: "EuroSys",
    year: 2015,
    collection: "Scheduling",
    tags: ["kubernetes", "scheduling", "distributed"],
    minutes: 41,
    saved: true,
    trending: false,
    abstract:
      "Borg runs hundreds of thousands of jobs across tens of thousands of machines, mixing latency-sensitive services with batch work through priorities, quota and resource reclamation. Its lessons became Kubernetes.",
    keyIdeas: [
      "Bin-packing latency-sensitive and batch work raises utilisation dramatically",
      "Declarative job specs plus reconciliation loops beat imperative provisioning",
      "Failure is a steady state, not an event",
    ],
    math: "utilisation = Σ used / Σ allocatable\nreclaimed = allocated − actual_usage (feeds batch tier)",
    implementation: [
      "Map to Kubernetes: priority classes, requests vs limits, PodDisruptionBudgets.",
      "GPU workloads cannot be overcommitted the way CPU can — reservations are hard.",
    ],
    implications: [
      "GPU inference should hold guaranteed QoS",
      "Batch fine-tuning belongs in a reclaimable tier",
    ],
    references: ["Omega: flexible, scalable schedulers (EuroSys'13)"],
    repos: [{ label: "kubernetes/kubernetes", url: "https://github.com/kubernetes/kubernetes" }],
    relatedProjects: [],
    highlights: ['"Everything fails all the time; the system must expect it."'],
    notes: "Background reading before the Kubernetes GPU scheduling node unlocks.",
  },
];
