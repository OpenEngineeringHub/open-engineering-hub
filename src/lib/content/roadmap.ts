export type NodeStatus = "completed" | "active" | "available" | "locked";

export type RoadmapNode = {
  id: string;
  title: string;
  status: NodeStatus;
  completion: number;
  hours: number;
  difficulty: number;
  prerequisites: string[];
  summary: string;
  lessons: string[];
  labs: string[];
  projects: string[];
  papers: string[];
  terminal: string[];
  outcomes: string[];
};

export const roadmapNodes: RoadmapNode[] = [
  {
    id: "computer-architecture",
    title: "Computer Architecture",
    status: "completed",
    completion: 100,
    hours: 18,
    difficulty: 2,
    prerequisites: [],
    summary:
      "Caches, memory hierarchy, instruction pipelines and the arithmetic intensity model that later explains why GPU kernels are memory bound.",
    lessons: ["Memory hierarchy & cache lines", "Pipelines, hazards and IPC", "Roofline model"],
    labs: ["Measure cache line size with pointer chasing", "Branch misprediction microbenchmark"],
    projects: ["Cache-aware matrix transpose"],
    papers: ["What Every Programmer Should Know About Memory (Drepper, 2007)"],
    terminal: ["perf stat -e cache-misses ./transpose", "lscpu | grep -i cache"],
    outcomes: [
      "Predict whether a kernel is compute or memory bound",
      "Reason about false sharing and alignment",
    ],
  },
  {
    id: "operating-systems",
    title: "Operating Systems",
    status: "completed",
    completion: 100,
    hours: 22,
    difficulty: 3,
    prerequisites: ["computer-architecture"],
    summary:
      "Processes, scheduling, virtual memory, page faults and syscall cost — the foundation for container isolation and GPU host-side stalls.",
    lessons: [
      "Virtual memory & page tables",
      "Schedulers and latency",
      "Syscalls and context switches",
    ],
    labs: ["Implement a fixed-size slab allocator", "Trace page faults with mmap"],
    projects: ["Mini process supervisor with cgroups"],
    papers: ["The Linux Scheduler: A Decade of Wasted Cores (2016)"],
    terminal: ["strace -c ./server", "cat /proc/self/status | grep VmRSS"],
    outcomes: ["Explain tail latency caused by scheduling", "Read /proc for live diagnostics"],
  },
  {
    id: "linux",
    title: "Linux Systems",
    status: "completed",
    completion: 92,
    hours: 16,
    difficulty: 2,
    prerequisites: ["operating-systems"],
    summary:
      "The engineer's daily surface: filesystems, namespaces, cgroups v2, systemd units, signals and observability tooling.",
    lessons: [
      "Namespaces & cgroups v2",
      "systemd units for services",
      "Signals and graceful shutdown",
    ],
    labs: ["Build a container from scratch with unshare", "Limit memory with cgroup v2"],
    projects: ["Hardened service unit for an inference daemon"],
    papers: ["Borg, Omega, and Kubernetes (ACM Queue, 2016)"],
    terminal: ["unshare -Urm --pid --fork bash", "systemd-cgls | head -40"],
    outcomes: ["Isolate a workload without Docker", "Debug OOM kills from cgroup events"],
  },
  {
    id: "networking",
    title: "Networking",
    status: "active",
    completion: 64,
    hours: 20,
    difficulty: 3,
    prerequisites: ["linux"],
    summary:
      "TCP behaviour under load, HTTP/2 multiplexing, gRPC streaming and why token streaming needs careful flush semantics.",
    lessons: [
      "TCP congestion & bufferbloat",
      "HTTP/2 vs gRPC streaming",
      "Load balancing strategies",
    ],
    labs: ["Stream SSE tokens through a proxy", "Reproduce head-of-line blocking"],
    projects: ["Latency-aware reverse proxy for model replicas"],
    papers: ["BBR: Congestion-Based Congestion Control (2016)"],
    terminal: ["ss -tin state established", "tc qdisc add dev eth0 root netem delay 80ms"],
    outcomes: ["Diagnose p99 latency from network telemetry", "Design a streaming token transport"],
  },
  {
    id: "docker",
    title: "Docker & Images",
    status: "available",
    completion: 0,
    hours: 12,
    difficulty: 2,
    prerequisites: ["linux"],
    summary:
      "Layer caching, multi-stage builds, CUDA base images and shipping a 12 GB model server without shipping 12 GB of build tools.",
    lessons: [
      "Layer caching mental model",
      "Multi-stage CUDA builds",
      "Runtime users & read-only rootfs",
    ],
    labs: ["Cut an image from 6.2 GB to 1.4 GB", "Pin CUDA + driver compatibility"],
    projects: ["Reproducible inference image with SBOM"],
    papers: ["Slacker: Fast Distribution with Lazy Docker Containers (FAST'16)"],
    terminal: ["docker build --progress=plain .", "dive ghcr.io/oeh/vllm:0.6"],
    outcomes: ["Build deterministic GPU images", "Reason about cold-start pull time"],
  },
  {
    id: "kubernetes",
    title: "Kubernetes",
    status: "locked",
    completion: 0,
    hours: 26,
    difficulty: 4,
    prerequisites: ["docker", "networking"],
    summary:
      "Scheduling GPU pods, device plugins, HPA on custom metrics, PodDisruptionBudgets and rolling a model without dropping streams.",
    lessons: [
      "GPU device plugin & topology",
      "Autoscaling on queue depth",
      "Zero-downtime model rollout",
    ],
    labs: ["Scale replicas on tokens/sec metric", "Drain a node holding live streams"],
    projects: ["Multi-replica LLM serving cluster"],
    papers: ["Large-scale cluster management at Google with Borg (2015)"],
    terminal: ["kubectl get pods -o wide -l app=vllm", "kubectl top pod --containers"],
    outcomes: ["Operate GPU workloads safely", "Autoscale on real serving signals"],
  },
  {
    id: "llm-serving",
    title: "LLM Serving",
    status: "locked",
    completion: 0,
    hours: 24,
    difficulty: 4,
    prerequisites: ["kubernetes"],
    summary:
      "Continuous batching, paged KV cache, prefill/decode split, scheduling policies and SLO-driven capacity planning.",
    lessons: ["Continuous batching", "PagedAttention & KV blocks", "Prefill/decode disaggregation"],
    labs: ["Tune max_num_seqs for throughput", "Measure TTFT vs TPOT tradeoff"],
    projects: ["Serving stack with SLO-based admission control"],
    papers: ["Efficient Memory Management for LLM Serving with PagedAttention (2023)"],
    terminal: ["vllm serve meta-llama/Llama-3.1-8B --max-num-seqs 256", "nvidia-smi dmon -s um"],
    outcomes: ["Hit a p95 TTFT budget", "Size KV cache for a target concurrency"],
  },
  {
    id: "inference-engineering",
    title: "Inference Engineering",
    status: "locked",
    completion: 0,
    hours: 30,
    difficulty: 5,
    prerequisites: ["llm-serving"],
    summary:
      "Quantization, speculative decoding, CUDA graph capture, kernel fusion and squeezing the last 30% out of a GPU.",
    lessons: ["Speculative decoding", "FP8 / INT4 quantization", "CUDA graphs & kernel fusion"],
    labs: ["Implement draft-model speculation", "Profile attention kernels with Nsight"],
    projects: ["Custom fused attention kernel"],
    papers: [
      "FlashAttention-2 (2023)",
      "Fast Inference from Transformers via Speculative Decoding (2023)",
    ],
    terminal: ["ncu --set full ./attn_bench", "nsys profile -t cuda,nvtx python bench.py"],
    outcomes: ["Raise tokens/sec without quality loss", "Read a kernel profile and act on it"],
  },
];

export const weeklyGoal = {
  label: "Ship a streaming proxy",
  done: 3,
  total: 5,
  hoursLogged: 6.5,
  hoursTarget: 10,
};
