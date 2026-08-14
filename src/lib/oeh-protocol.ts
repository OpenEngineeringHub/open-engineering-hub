/**
 * OEH Task Protocol
 *
 * Defines the data contract between the platform, the CLI, and the verification engine.
 * Task ID format: <course>-<chapter>-<type>-<num>
 * Examples: ie-ch03-lab-001, ie-ch04-prj-001, sys-ch02-lab-003
 */

// ─── Task ID ─────────────────────────────────────────────────────────────────

export type OehCourseCode = "ie" | "sys" | "ai" | "be" | "sec" | "dsa";

export type OehTaskType = "lab" | "prj" | "chg" | "inc";

/** Parsed representation of an OEH task ID string */
export type OehTaskId = {
  raw: string; // "ie-ch03-lab-001"
  course: OehCourseCode; // "ie"
  chapter: number; // 3
  type: OehTaskType; // "lab"
  num: number; // 1
};

export function parseOehTaskId(raw: string): OehTaskId | null {
  const match = raw.match(/^([a-z]+)-ch(\d+)-(lab|prj|chg|inc)-(\d+)$/);
  if (!match) return null;
  return {
    raw,
    course: match[1] as OehCourseCode,
    chapter: parseInt(match[2]!, 10),
    type: match[3] as OehTaskType,
    num: parseInt(match[4]!, 10),
  };
}

export function formatOehTaskId(id: OehTaskId): string {
  return `${id.course}-ch${String(id.chapter).padStart(2, "0")}-${id.type}-${String(id.num).padStart(3, "0")}`;
}

// ─── Task Spec ───────────────────────────────────────────────────────────────

/**
 * Task specification served to the CLI via GET /api/tasks/:taskId/spec
 * The CLI reads this to know what to verify.
 */
export type OehTaskSpec = {
  taskId: string;
  version: number;
  type: OehTaskType;
  title: string;
  courseCode: OehCourseCode;
  chapter: number;

  /** Minimum environment requirements */
  environment: {
    os?: "linux" | "macos" | "windows" | "any";
    runtime?: string; // "python3.12", "node20", "go1.22"
    tools?: string[]; // ["ollama", "docker", "git"]
  };

  /** Verification steps the CLI will run */
  verificationSteps: OehCliVerificationStep[];

  /** Files that must be present in the workspace */
  requiredFiles?: string[];
};

export type OehCliVerificationStep = {
  id: string;
  label: string;
  type: "http" | "process" | "file" | "command" | "benchmark" | "manual";
  /** For http type */
  url?: string;
  method?: "GET" | "POST";
  body?: string;
  expectedStatus?: number;
  /** For process type */
  processName?: string;
  /** For file type */
  filePath?: string;
  /** For command type */
  command?: string;
  expectedOutputPattern?: string;
  /** For benchmark type */
  benchmarkTarget?: string;
  maxLatencyMs?: number;
  /** Optional — failing this step doesn't block submission */
  optional?: boolean;
};

// ─── Submission ───────────────────────────────────────────────────────────────

/**
 * Submitted by the CLI via POST /api/submissions
 */
export type OehSubmission = {
  taskId: string;
  token: string; // User's OEH auth token
  workspaceId?: string;
  evidence: OehEvidence;
  gitInfo?: {
    remote?: string;
    branch?: string;
    commit?: string;
    repoUrl?: string;
  };
  submittedAt: string; // ISO
  cliVersion: string;
};

/**
 * Evidence collected by the CLI verification runs.
 */
export type OehEvidence = {
  verificationResults: OehVerificationResult[];
  metrics?: Record<string, number | string>; // e.g. ttft_ms: 184
  environment?: {
    os: string;
    arch: string;
    detectedTools: string[];
  };
};

export type OehVerificationResult = {
  stepId: string;
  passed: boolean;
  evidence?: string;
  errorMessage?: string;
  durationMs: number;
};

// ─── Submission Result ─────────────────────────────────────────────────────────

/**
 * Returned by the engine after authoritative verification.
 */
export type OehSubmissionResult = {
  submissionId: string;
  taskId: string;
  status: "pending" | "running" | "passed" | "failed" | "partial";
  score?: number; // 0-100
  passed: boolean;
  feedback?: string;
  breakdown?: Record<string, { passed: boolean; points: number; maxPoints: number }>;
  xpAwarded?: number;
  completedAt?: string;
};

// ─── CLI Connection Status ────────────────────────────────────────────────────

/**
 * Platform polls for this to show CLI connection status to the user.
 */
export type OehCliStatus = {
  connected: boolean;
  version?: string;
  workspaceId?: string;
  taskId?: string;
  lastSeen?: string;
};

// ─── Token ───────────────────────────────────────────────────────────────────

export type OehCliToken = {
  token: string; // UUID or JWT
  userId: string;
  createdAt: string;
  label?: string; // "My MacBook"
};

// ─── Workspace Mode ──────────────────────────────────────────────────────────

export type WorkspaceMode = "local" | "codespace" | "devcontainer";

export type WorkspaceOption = {
  mode: WorkspaceMode;
  label: string;
  description: string;
  setupCommand?: string;
  ctaLabel: string;
  ctaHref?: string;
  recommended?: boolean;
  badge?: string;
};

/** Returns workspace options for a given task */
export function getWorkspaceOptions(taskId: string, repoUrl?: string): WorkspaceOption[] {
  return [
    {
      mode: "local",
      label: "Local Machine",
      description: "Install the OEH CLI on your machine and verify tasks locally.",
      setupCommand: `oeh task start ${taskId}`,
      ctaLabel: "View Setup Instructions",
      recommended: true,
    },
    {
      mode: "codespace",
      label: "GitHub Codespaces",
      description: "Open a browser-based Linux environment. Uses your GitHub account's free quota (120h/month).",
      ctaLabel: "Open in Codespace",
      ctaHref: repoUrl
        ? `https://codespaces.new/${repoUrl}?quickstart=1`
        : `https://github.com/codespaces/new?template_repository=open-engineering-hub/oeh-workspace&ref=main`,
      badge: "120h/month free",
    },
    {
      mode: "devcontainer",
      label: "VS Code + Docker",
      description: "Clone the repo and open in a Dev Container locally via VS Code.",
      ctaLabel: "View Dev Container Setup",
    },
  ];
}
