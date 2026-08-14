/**
 * Core course / chapter / activity type definitions.
 *
 * Everything in the learning engine is built on these types.
 * Content (seed data) and user state (store) both reference these.
 */

// ─── Activity Types ──────────────────────────────────────────────────────────

export type ActivityType = "reading" | "video" | "quiz" | "lab" | "project";

export type ActivityStatus = "not_started" | "in_progress" | "completed" | "failed";

/** A single question inside a quiz activity */
export type QuizQuestion = {
  id: string;
  text: string;
  options: string[];
  /** Index of the correct option (0-based) */
  correctIndex: number;
  explanation?: string;
};

// ─── Lab Verification System ─────────────────────────────────────────────────

export type VerificationType =
  | "manual" // User self-reports (fallback only)
  | "command_match" // Checks if a specific command was likely run
  | "output_check" // Validates expected output pattern
  | "http_check" // Verifies an HTTP endpoint is responding
  | "file_check" // Verifies a file exists
  | "process_check"; // Verifies a process is running

export type VerificationStatus = "idle" | "running" | "passed" | "failed" | "skipped";

/** A single hidden verification check for a lab task */
export type VerificationCheck = {
  id: string;
  label: string; // What's being checked, e.g. "Ollama server responding"
  description?: string; // Technical detail
  verificationType: VerificationType;
  /** For http_check: URL to probe */
  targetUrl?: string;
  /** For command_match: expected command pattern */
  expectedPattern?: string;
  /** What success looks like (displayed after verification) */
  successEvidence?: string;
  /** What failure looks like with a hint */
  failureHint?: string;
  /** Simulated check timing in ms (for demo mode) */
  simulatedDurationMs?: number;
  /** If true, failing this check does not block lab completion */
  optional?: boolean;
};

/** A single task inside a lab activity */
export type LabTask = {
  id: string;
  title: string;
  description: string;
  /** CLI commands the learner should run — shown as copyable snippets */
  commands?: string[];
  /** Key concept this task teaches */
  concept?: string;
  /** Verification checks that must pass for this task */
  verificationChecks: VerificationCheck[];
  /** Hint ladder — index 0 = gentle hint, index 2 = near-solution */
  hints?: string[];
  /** Whether this task can be verified by the OEH CLI */
  cliVerifiable?: boolean;
};

// ─── Project Evaluation System ───────────────────────────────────────────────

export type ProjectCheckCategory =
  | "functionality"
  | "engineering"
  | "performance"
  | "security"
  | "documentation";

export type ProjectRequirementCheck = {
  id: string;
  label: string;
  description: string;
  category: ProjectCheckCategory;
  points: number; // Max points for this check
  /** Visible test description */
  visibleTest?: string;
  /** What a passing submission looks like */
  passCriteria?: string;
  required: boolean;
};

/** Base activity — all activity types extend this */
export type BaseActivity = {
  id: string;
  chapterId: string;
  type: ActivityType;
  title: string;
  /** Display order inside the chapter (1-based) */
  order: number;
  /** Whether this activity must be completed to unlock the next */
  required: boolean;
  /** XP awarded on completion */
  xp: number;
  /** Estimated time in minutes */
  estimateMinutes?: number;
};

export type ReadingActivity = BaseActivity & {
  type: "reading";
  /** Markdown content */
  content: string;
  /** Key terms for sidebar */
  keyTerms?: { term: string; definition: string }[];
};

export type VideoActivity = BaseActivity & {
  type: "video";
  /** YouTube embed URL or placeholder */
  videoUrl: string;
  durationMinutes: number;
  description?: string;
};

export type QuizActivity = BaseActivity & {
  type: "quiz";
  questions: QuizQuestion[];
  /** Minimum score (0-1) to pass */
  passThreshold: number;
};

export type LabActivity = BaseActivity & {
  type: "lab";
  /** Mission / objective of the lab */
  mission: string;
  tasks: LabTask[];
  /** Setup instructions (markdown) */
  setup?: string;
  /** Environment requirements */
  environment?: {
    runtime?: string;
    required?: string[];
    os?: string;
  };
  /**
   * OEH Task ID for CLI verification.
   * Format: ie-ch03-lab-001 (course-chapter-type-number)
   */
  oehTaskId?: string;
};

export type ProjectActivity = BaseActivity & {
  type: "project";
  /** Full project description (markdown) */
  description: string;
  /** List of requirements user must fulfil */
  requirements: string[];
  /** Detailed requirement checks for evaluation pipeline */
  requirementChecks?: ProjectRequirementCheck[];
  /** Submission instructions */
  submissionInstructions: string;
  /** What the final deliverable looks like */
  deliverables?: string[];
  /**
   * OEH Task ID for CLI submission.
   * Format: ie-ch04-prj-001
   */
  oehTaskId?: string;
};

export type Activity =
  ReadingActivity | VideoActivity | QuizActivity | LabActivity | ProjectActivity;

// ─── Chapter ─────────────────────────────────────────────────────────────────

export type Chapter = {
  id: string;
  courseId: string;
  /** Display order inside the course (1-based) */
  order: number;
  title: string;
  summary: string;
  objectives: string[];
  estimateMinutes: number;
  activities: Activity[];
};

// ─── Course ───────────────────────────────────────────────────────────────────

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type Course = {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  description: string;
  difficulty: DifficultyLevel;
  difficultyRange: string; // e.g. "Beginner → Advanced"
  estimateHours: number;
  /** What the learner will build by the end */
  whatYoullBuild: string[];
  /** High-level path sections (e.g. "01 Foundations", "02 Serving") */
  pathSections: CoursePathSection[];
  chapters: Chapter[];
  tags: string[];
  /** If true, visible in catalog */
  published: boolean;
};

export type CoursePathSection = {
  id: string;
  title: string;
  /** Chapter IDs that belong to this section */
  chapterIds: string[];
};
