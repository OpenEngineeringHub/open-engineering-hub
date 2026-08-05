export const profile = {
  handle: "you@oeh",
  title: "Inference Engineering · Level 6",
  since: "Joined Jan 2026",
  streak: 23,
  bestStreak: 41,
  hoursTotal: 212,
  xp: 14820,
  nextLevelXp: 18000,
};

export const counters = [
  { id: "lessons", label: "Lessons completed", value: "38", hint: "of 61 published" },
  { id: "labs", label: "Labs passed", value: "24", hint: "3 first-try" },
  { id: "projects", label: "Projects shipped", value: "4", hint: "1 in review" },
  { id: "papers", label: "Papers completed", value: "17", hint: "with notes" },
  { id: "commands", label: "Terminal commands", value: "3 214", hint: "last 90 days" },
];

export const skills = [
  { id: "linux", label: "Linux systems", level: 92, state: "mastered" as const },
  { id: "networking", label: "Networking", level: 64, state: "in-progress" as const },
  { id: "docker", label: "Containers", level: 48, state: "in-progress" as const },
  { id: "k8s", label: "Kubernetes", level: 22, state: "in-progress" as const },
  { id: "serving", label: "LLM serving", level: 35, state: "in-progress" as const },
  { id: "cuda", label: "CUDA & kernels", level: 12, state: "locked" as const },
];

export const timeline = [
  { t: "Today", label: "Started Lab 04 — KV cache sizing", kind: "lab" as const },
  { t: "Yesterday", label: "Completed lesson: HTTP/2 vs gRPC streaming", kind: "lesson" as const },
  { t: "Aug 02", label: "Shipped mini-container-runtime v1.0", kind: "project" as const },
  { t: "Jul 29", label: "Read PagedAttention (SOSP'23) + 6 highlights", kind: "paper" as const },
  { t: "Jul 24", label: "Unlocked skill: Linux systems — mastered", kind: "skill" as const },
  { t: "Jul 18", label: "23-day streak reached", kind: "streak" as const },
];

export const achievements = [
  { id: "a1", label: "Zero-preemption serving run", date: "Aug 01", earned: true },
  { id: "a2", label: "Shipped 3 projects", date: "Jul 20", earned: true },
  { id: "a3", label: "1 000 terminal commands", date: "Jun 11", earned: true },
  { id: "a4", label: "Read 25 papers", date: "—", earned: false },
  { id: "a5", label: "Wrote a CUDA kernel", date: "—", earned: false },
];

export const certificates = [
  { id: "c1", label: "Linux Systems Engineering", issued: "Jul 24, 2026", hash: "0x9f2c…be41" },
  { id: "c2", label: "Container Fundamentals", issued: "May 09, 2026", hash: "0x41ab…70d2" },
];

export const commandUsage = [
  { cmd: "kubectl", count: 612 },
  { cmd: "nvidia-smi", count: 488 },
  { cmd: "docker", count: 431 },
  { cmd: "curl", count: 356 },
  { cmd: "perf", count: 214 },
  { cmd: "strace", count: 168 },
];

/** 26 weeks × 7 days of activity intensity 0–4, deterministic. */
export const heatmap: number[][] = Array.from({ length: 26 }, (_, w) =>
  Array.from({ length: 7 }, (_, d) => {
    const n = (w * 7 + d) % 17;
    if (d === 0 && n % 3 === 0) return 0;
    return [0, 1, 1, 2, 2, 3, 4, 3, 2, 1, 0, 2, 3, 4, 4, 1, 2][n] ?? 0;
  }),
);
