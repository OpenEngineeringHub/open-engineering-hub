/**
 * User-side type definitions.
 *
 * These represent everything stored in the user's Zustand store (persisted to
 * localStorage). In a future with a real backend, these map 1-to-1 with DB rows.
 */

import type { ActivityType, VerificationStatus } from "./course";

// ─── Profile ─────────────────────────────────────────────────────────────────

export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type Interest = "ai" | "systems" | "infrastructure" | "security" | "robotics" | "compilers";

export type UserProfile = {
  /** Internal ID (generated on profile setup) */
  id: string;
  name: string;
  username: string;
  interests: Interest[];
  experienceLevel: ExperienceLevel;
  /** ISO string */
  createdAt: string;
  /** Engineering level (1–10, derived from XP) */
  level: number;
};

// ─── Enrollment ───────────────────────────────────────────────────────────────

export type EnrollmentStatus = "active" | "completed" | "paused";

export type Enrollment = {
  id: string;
  userId: string;
  courseId: string;
  status: EnrollmentStatus;
  /** ISO string */
  startedAt: string;
  completedAt?: string;
  /** ID of the chapter the user is currently on */
  currentChapterId: string;
  /** ID of the activity the user is currently on */
  currentActivityId: string;
};

// ─── Activity Progress ────────────────────────────────────────────────────────

export type ActivityProgress = {
  userId: string;
  activityId: string;
  chapterId: string;
  courseId: string;
  type: ActivityType;
  status: "not_started" | "in_progress" | "completed" | "failed";
  /** 0-1 score for quiz; undefined for others */
  score?: number;
  attempts: number;
  startedAt?: string;
  completedAt?: string;
};

// ─── Chapter Progress ─────────────────────────────────────────────────────────

export type ChapterProgress = {
  userId: string;
  chapterId: string;
  courseId: string;
  /** 0-100 */
  completionPercent: number;
  completedActivities: string[];
  completed: boolean;
  completedAt?: string;
};

// ─── Course Progress ──────────────────────────────────────────────────────────

export type CourseProgress = {
  userId: string;
  courseId: string;
  /** 0-100 */
  completionPercent: number;
  completedChapters: string[];
  /** Chapter IDs that are currently unlocked */
  unlockedChapters: string[];
  completed: boolean;
  completedAt?: string;
};

// ─── XP Events ───────────────────────────────────────────────────────────────

export type XpSourceType =
  "activity_complete" | "chapter_complete" | "course_complete" | "achievement_unlock";

export type XpEvent = {
  id: string;
  userId: string;
  sourceType: XpSourceType;
  sourceId: string;
  xp: number;
  /** The raw XP before multiplier */
  baseXp?: number;
  /** XP multiplier applied (1.0 = full, 0.5 = used solution) */
  multiplier?: number;
  /** ISO string */
  createdAt: string;
  label: string;
};

// ─── Achievements ─────────────────────────────────────────────────────────────

export type AchievementId =
  | "first_activity"
  | "first_quiz"
  | "first_lab"
  | "first_project"
  | "first_chapter"
  | "scholar"
  | "lab_runner"
  | "project_builder"
  | "independent_solver"   // Completed lab with no hints
  | "debugger"             // Passed verification after a failure
  | "speed_runner";        // Completed lab under estimated time

export type Achievement = {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  /** Condition description for display */
  condition: string;
};

export type UserAchievement = {
  achievementId: AchievementId;
  unlockedAt: string;
  xpAwarded: number;
};

// ─── Certificates ─────────────────────────────────────────────────────────────

export type Certificate = {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
};

// ─── Quiz Attempt ─────────────────────────────────────────────────────────────

export type QuizAttempt = {
  id: string;
  userId: string;
  activityId: string;
  /** Selected option index per question */
  answers: number[];
  /** 0-1 */
  score: number;
  passed: boolean;
  completedAt: string;
};

// ─── Lab Verification ─────────────────────────────────────────────────────────

/** Result of a single verification check run */
export type TaskCheckResult = {
  checkId: string;
  status: VerificationStatus;
  /** Evidence collected (e.g. HTTP response, output snippet) */
  evidence?: string;
  /** Error or hint message on failure */
  failureMessage?: string;
  /** Duration of the check in ms */
  durationMs?: number;
};

/** A full verification run for a task */
export type TaskVerificationRun = {
  taskId: string;
  runAt: string;
  checkResults: TaskCheckResult[];
  passed: boolean;
  /** Number of hints used before this run */
  hintsUsedAtRun: number;
};

// ─── Lab Attempt ──────────────────────────────────────────────────────────────

export type LabAttempt = {
  id: string;
  userId: string;
  activityId: string;
  startedAt: string;
  completedAt?: string;
  /** IDs of tasks that have been verified as passed */
  verifiedTasks: string[];
  /** Full verification history per task */
  verificationRuns: TaskVerificationRun[];
  /** Total hints used across all tasks */
  hintsUsed: number;
  /** Per-task hint counts */
  hintsByTask: Record<string, number>;
  /** Final XP multiplier (1.0 → 0.5 based on help used) */
  xpMultiplier: number;
  /** Total verification attempts */
  totalRuns: number;
  completed: boolean;
};

// ─── Project Submission ───────────────────────────────────────────────────────

export type ProjectCheckResult = {
  checkId: string;
  /** passed | failed | skipped | pending */
  status: "passed" | "failed" | "skipped" | "pending";
  pointsAwarded: number;
  maxPoints: number;
  feedback?: string;
};

export type ProjectEvaluationStatus =
  | "pending"
  | "analyzing"
  | "building"
  | "testing"
  | "scoring"
  | "complete"
  | "failed";

export type ProjectSubmission = {
  id: string;
  userId: string;
  activityId: string;
  description: string;
  url?: string;
  submittedAt: string;
  /** Evaluation pipeline state */
  evaluationStatus: ProjectEvaluationStatus;
  /** Check results from evaluation pipeline */
  checkResults?: ProjectCheckResult[];
  /** 0-100 total score */
  totalScore?: number;
  /** Breakdown by category */
  scoreByCategory?: Record<string, { earned: number; max: number }>;
  /** AI feedback summary */
  aiFeedback?: string;
};

// ─── Mentor Conversation ─────────────────────────────────────────────────────

export type MentorMessageRole = "user" | "mentor" | "system";

export type MentorMessage = {
  id: string;
  role: MentorMessageRole;
  content: string;
  timestamp: string;
  /** Context snapshot at time of message */
  context?: {
    activityId?: string;
    taskId?: string;
    hintsUsed?: number;
    verificationState?: string;
  };
};

export type MentorSession = {
  id: string;
  activityId: string;
  messages: MentorMessage[];
  startedAt: string;
  /** Current help level (0=no help, 5=solution shown) */
  helpLevel: number;
};

// ─── OEH CLI Tokens ──────────────────────────────────────────────────────────

/** A token the user generates on the platform and pastes into the CLI */
export type OehCliToken = {
  id: string;
  userId: string;
  /** The actual token string (UUID) */
  token: string;
  /** Human label for this token device */
  label: string;
  createdAt: string;
  lastUsedAt?: string;
  /** Whether this token is active */
  active: boolean;
};

// ─── OEH CLI Submissions ─────────────────────────────────────────────────────

export type OehCliSubmissionStatus =
  | "received"       // Platform received the submission
  | "running"        // Authoritative verification running
  | "passed"         // All checks passed
  | "partial"        // Some checks passed
  | "failed"         // Verification failed
  | "error";         // Internal error

/** A submission sent from the user's CLI */
export type OehCliSubmission = {
  id: string;
  userId: string;
  taskId: string;       // e.g. "ie-ch03-lab-001"
  activityId?: string;  // linked activity in platform
  status: OehCliSubmissionStatus;
  /** Evidence from local CLI verification */
  localEvidence?: {
    stepsPassed: number;
    stepsTotal: number;
    metrics?: Record<string, string | number>;
    environment?: string;
  };
  /** Result from authoritative verifier */
  score?: number;
  xpAwarded?: number;
  feedback?: string;
  submittedAt: string;
  completedAt?: string;
  cliVersion?: string;
  gitCommit?: string;
  repoUrl?: string;
};

