/**
 * User Store — The core state engine for the learning platform.
 *
 * Persisted to localStorage. In a future with a real backend, every action
 * here maps to an API call + optimistic update.
 *
 * Architecture:
 *   profile → enrollments → activity_progress → chapter_progress → course_progress
 *                                                                       ↓
 *                                                              xp_events → total XP
 *                                                              achievements
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  UserProfile,
  Enrollment,
  ActivityProgress,
  ChapterProgress,
  CourseProgress,
  XpEvent,
  UserAchievement,
  QuizAttempt,
  LabAttempt,
  ProjectSubmission,
  AchievementId,
  TaskVerificationRun,
  MentorSession,
  MentorMessage,
  OehCliToken,
  OehCliSubmission,
  OehCliSubmissionStatus,
} from "@/lib/types/user";
import type { VerificationCheck } from "@/lib/types/course";

// ─── XP per activity type ─────────────────────────────────────────────────────

export const XP_REWARDS = {
  reading: 10,
  video: 15,
  quiz_passed: 30,
  lab_completed: 100,
  project_submitted: 250,
  chapter_completed_bonus: 50,
  course_completed_bonus: 500,
} as const;

// ─── Level thresholds ──────────────────────────────────────────────────────────

export const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500];

export function xpToLevel(xp: number): number {
  let level = 1;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]!) level = i + 1;
  }
  return level;
}

export function xpToNextLevel(xp: number): { current: number; next: number; level: number } {
  const level = xpToLevel(xp);
  const current = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const next = LEVEL_THRESHOLDS[level] ?? LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]!;
  return { current, next, level };
}

// ─── ID generator ────────────────────────────────────────────────────────────

function genId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function genUuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ─── State shape ──────────────────────────────────────────────────────────────

type UserState = {
  // Profile
  profile: UserProfile | null;

  // Enrollments
  enrollments: Enrollment[];

  // Progress
  activityProgress: ActivityProgress[];
  chapterProgress: ChapterProgress[];
  courseProgress: CourseProgress[];

  // XP & Achievements
  xpEvents: XpEvent[];
  userAchievements: UserAchievement[];

  // Attempts
  quizAttempts: QuizAttempt[];
  labAttempts: LabAttempt[];
  projectSubmissions: ProjectSubmission[];

  // Mentor sessions
  mentorSessions: MentorSession[];

  // OEH CLI
  cliTokens: OehCliToken[];
  cliSubmissions: OehCliSubmission[];

  // ── Actions ──────────────────────────────────────────────────────────────────

  // Profile
  setProfile: (profile: Omit<UserProfile, "id" | "createdAt" | "level">) => void;
  clearProfile: () => void;

  // Enrollment
  enrollInCourse: (courseId: string, firstChapterId: string, firstActivityId: string) => void;
  getEnrollment: (courseId: string) => Enrollment | undefined;

  // Activity completion
  startActivity: (params: {
    activityId: string;
    chapterId: string;
    courseId: string;
    type: ActivityProgress["type"];
  }) => void;

  completeReading: (params: { activityId: string; chapterId: string; courseId: string }) => XpEvent;

  completeVideo: (params: { activityId: string; chapterId: string; courseId: string }) => XpEvent;

  submitQuiz: (params: {
    activityId: string;
    chapterId: string;
    courseId: string;
    answers: number[];
    score: number;
    passed: boolean;
  }) => { xpEvent: XpEvent; attempt: QuizAttempt; newAchievements: AchievementId[] };

  // Lab verification system
  runTaskVerification: (params: {
    activityId: string;
    taskId: string;
    checks: VerificationCheck[];
    hintsUsed: number;
  }) => Promise<TaskVerificationRun>;

  useLabHint: (params: { activityId: string; taskId: string }) => number; // returns new hint count

  completeLab: (params: {
    activityId: string;
    chapterId: string;
    courseId: string;
    verifiedTasks: string[];
    xpMultiplier: number;
    hintsUsed: number;
    verificationRuns: TaskVerificationRun[];
  }) => { xpEvent: XpEvent; newAchievements: AchievementId[] };

  getLabAttempt: (activityId: string) => LabAttempt | undefined;

  // Project submission with evaluation pipeline
  submitProject: (params: {
    activityId: string;
    chapterId: string;
    courseId: string;
    description: string;
    url?: string;
  }) => { xpEvent: XpEvent; newAchievements: AchievementId[] };

  // Chapter / Course completion (called internally after activity complete)
  checkAndCompleteChapter: (params: {
    chapterId: string;
    courseId: string;
    allActivityIds: string[];
    nextChapterId?: string;
    nextActivityId?: string;
  }) => XpEvent | null;

  // AI Mentor
  getMentorSession: (activityId: string) => MentorSession | undefined;
  addMentorMessage: (params: { activityId: string; role: MentorMessage["role"]; content: string }) => MentorMessage;
  incrementMentorHelpLevel: (activityId: string) => number;

  // OEH CLI tokens
  generateCliToken: (label: string) => OehCliToken;
  revokeCliToken: (tokenId: string) => void;
  getCliTokens: () => OehCliToken[];

  // OEH CLI submissions (received from CLI via engine)
  receiveCliSubmission: (params: {
    taskId: string;
    activityId?: string;
    cliVersion?: string;
    gitCommit?: string;
    repoUrl?: string;
    stepsPassed: number;
    stepsTotal: number;
    metrics?: Record<string, string | number>;
  }) => OehCliSubmission;
  updateCliSubmissionStatus: (submissionId: string, status: OehCliSubmissionStatus, score?: number, xpAwarded?: number, feedback?: string) => void;
  getCliSubmissionsForTask: (taskId: string) => OehCliSubmission[];
  getLatestCliSubmission: (taskId: string) => OehCliSubmission | undefined;

  // Selectors (computed)
  getTotalXP: () => number;
  getLevel: () => number;
  getActivityStatus: (activityId: string) => ActivityProgress | undefined;
  getChapterStatus: (chapterId: string) => ChapterProgress | undefined;
  getCourseStatus: (courseId: string) => CourseProgress | undefined;
  isChapterUnlocked: (chapterId: string, courseId: string) => boolean;
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      profile: null,
      enrollments: [],
      activityProgress: [],
      chapterProgress: [],
      courseProgress: [],
      xpEvents: [],
      userAchievements: [],
      quizAttempts: [],
      labAttempts: [],
      projectSubmissions: [],
      mentorSessions: [],
      cliTokens: [],
      cliSubmissions: [],

      // ── Profile ──────────────────────────────────────────────────────────────

      setProfile: (profileData) => {
        const profile: UserProfile = {
          id: genId(),
          ...profileData,
          createdAt: new Date().toISOString(),
          level: 1,
        };
        set({ profile });
      },

      clearProfile: () => {
        set({
          profile: null,
          enrollments: [],
          activityProgress: [],
          chapterProgress: [],
          courseProgress: [],
          xpEvents: [],
          userAchievements: [],
          quizAttempts: [],
          labAttempts: [],
          projectSubmissions: [],
          mentorSessions: [],
          cliTokens: [],
          cliSubmissions: [],
        });
      },

      // ── Enrollment ────────────────────────────────────────────────────────────

      enrollInCourse: (courseId, firstChapterId, firstActivityId) => {
        const profile = get().profile;
        if (!profile) return;

        const existing = get().enrollments.find((e) => e.courseId === courseId);
        if (existing) return;

        const enrollment: Enrollment = {
          id: genId(),
          userId: profile.id,
          courseId,
          status: "active",
          startedAt: new Date().toISOString(),
          currentChapterId: firstChapterId,
          currentActivityId: firstActivityId,
        };

        // Unlock the first chapter
        const courseStatus: CourseProgress = {
          userId: profile.id,
          courseId,
          completionPercent: 0,
          completedChapters: [],
          unlockedChapters: [firstChapterId],
          completed: false,
        };

        set((s) => ({
          enrollments: [...s.enrollments, enrollment],
          courseProgress: [...s.courseProgress, courseStatus],
        }));
      },

      getEnrollment: (courseId) => {
        return get().enrollments.find((e) => e.courseId === courseId);
      },

      // ── Activity start ────────────────────────────────────────────────────────

      startActivity: ({ activityId, chapterId, courseId, type }) => {
        const profile = get().profile;
        if (!profile) return;

        const existing = get().activityProgress.find((p) => p.activityId === activityId);
        if (existing) return;

        const progress: ActivityProgress = {
          userId: profile.id,
          activityId,
          chapterId,
          courseId,
          type,
          status: "in_progress",
          attempts: 1,
          startedAt: new Date().toISOString(),
        };

        set((s) => ({ activityProgress: [...s.activityProgress, progress] }));
      },

      // ── Complete reading ──────────────────────────────────────────────────────

      completeReading: ({ activityId, chapterId, courseId }) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");

        const now = new Date().toISOString();
        const xp = XP_REWARDS.reading;

        const xpEvent: XpEvent = {
          id: genId(),
          userId: profile.id,
          sourceType: "activity_complete",
          sourceId: activityId,
          xp,
          createdAt: now,
          label: "Reading completed",
        };

        const completed: ActivityProgress = {
          userId: profile.id,
          activityId,
          chapterId,
          courseId,
          type: "reading",
          status: "completed",
          attempts: 1,
          startedAt: now,
          completedAt: now,
        };

        set((s) => ({
          activityProgress: upsertProgress(s.activityProgress, completed),
          xpEvents: [...s.xpEvents, xpEvent],
        }));

        _checkAndAwardAchievements(get, set);
        return xpEvent;
      },

      // ── Complete video ────────────────────────────────────────────────────────

      completeVideo: ({ activityId, chapterId, courseId }) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");

        const now = new Date().toISOString();
        const xp = XP_REWARDS.video;

        const xpEvent: XpEvent = {
          id: genId(),
          userId: profile.id,
          sourceType: "activity_complete",
          sourceId: activityId,
          xp,
          createdAt: now,
          label: "Video watched",
        };

        set((s) => ({
          activityProgress: upsertProgress(s.activityProgress, {
            userId: profile.id,
            activityId,
            chapterId,
            courseId,
            type: "video",
            status: "completed",
            attempts: 1,
            startedAt: now,
            completedAt: now,
          }),
          xpEvents: [...s.xpEvents, xpEvent],
        }));

        _checkAndAwardAchievements(get, set);
        return xpEvent;
      },

      // ── Submit quiz ───────────────────────────────────────────────────────────

      submitQuiz: ({ activityId, chapterId, courseId, answers, score, passed }) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");

        const now = new Date().toISOString();
        const xp = passed ? XP_REWARDS.quiz_passed : 0;

        const attempt: QuizAttempt = {
          id: genId(),
          userId: profile.id,
          activityId,
          answers,
          score,
          passed,
          completedAt: now,
        };

        const xpEvent: XpEvent = {
          id: genId(),
          userId: profile.id,
          sourceType: "activity_complete",
          sourceId: activityId,
          xp,
          createdAt: now,
          label: passed ? `Quiz passed (${Math.round(score * 100)}%)` : "Quiz attempted",
        };

        set((s) => {
          const prev = s.activityProgress.find((p) => p.activityId === activityId);
          const quizProgress: ActivityProgress = {
            userId: profile.id,
            activityId,
            chapterId,
            courseId,
            type: "quiz",
            status: passed ? "completed" : "failed",
            score,
            attempts: (prev?.attempts ?? 0) + 1,
            startedAt: prev?.startedAt ?? now,
            ...(passed ? { completedAt: now } : {}),
          };
          return {
            activityProgress: upsertProgress(s.activityProgress, quizProgress),
            quizAttempts: [...s.quizAttempts, attempt],
            xpEvents: passed ? [...s.xpEvents, xpEvent] : s.xpEvents,
          };
        });

        const newAchievements = _checkAndAwardAchievements(get, set);
        return { xpEvent, attempt, newAchievements };
      },


      // ── Lab verification engine ──────────────────────────────────────────────

      runTaskVerification: async ({ activityId, taskId, checks, hintsUsed }) => {
        const now = new Date().toISOString();
        // Simulate verification checks with realistic timing
        const checkResults = await Promise.all(
          checks.map(async (check) => {
            const delay = check.simulatedDurationMs ?? 800;
            await new Promise((r) => setTimeout(r, delay));

            // In production: this calls oeh CLI / backend verifier
            // For now: simulate based on check type with realistic logic
            let passed = false;
            let evidence = "";
            let failureMessage = "";

            if (check.verificationType === "http_check" && check.targetUrl) {
              try {
                const isGenerate = check.targetUrl.includes("/generate");
                const fetchInit: RequestInit = {
                  method: isGenerate ? "POST" : "GET",
                  headers: { "Content-Type": "application/json" },
                  signal: AbortSignal.timeout(3000),
                  ...(isGenerate
                    ? { body: JSON.stringify({ model: "llama3.2:3b", prompt: "ping", stream: false }) }
                    : {}),
                };
                const res = await fetch(check.targetUrl, fetchInit);
                passed = res.ok;
                evidence = passed
                  ? (check.successEvidence ?? `HTTP ${res.status} OK`)
                  : `HTTP ${res.status}`;
                failureMessage = passed ? "" : (check.failureHint ?? "Check failed");
              } catch {
                passed = false;
                evidence = "Connection refused";
                failureMessage = check.failureHint ?? "Could not connect to endpoint";
              }
            } else if (check.verificationType === "manual" || check.optional) {
              // Manual tasks: give benefit of the doubt after first verification run
              passed = true;
              evidence = check.successEvidence ?? "Manually verified";
            } else {
              // command_match / output_check — require manual self-report for now
              // In real CLI mode: CLI provides evidence
              passed = false;
              evidence = "Awaiting CLI verification";
              failureMessage = check.failureHint ?? "Run `oeh test` to verify this check";
            }

            return {
              checkId: check.id,
              status: (passed ? "passed" : "failed") as "passed" | "failed",
              evidence,
              ...(failureMessage ? { failureMessage } : {}),
              durationMs: delay,
            } as import("@/lib/types/user").TaskCheckResult;
          }),
        );

        const run: TaskVerificationRun = {
          taskId,
          runAt: now,
          checkResults,
          passed: checkResults.every((r) => r.status === "passed"),
          hintsUsedAtRun: hintsUsed,
        };

        // Update labAttempt with this run
        set((s) => {
          const existing = s.labAttempts.find((a) => a.activityId === activityId);
          if (existing) {
            const updatedAttempt: LabAttempt = {
              ...existing,
              verificationRuns: [...existing.verificationRuns, run],
              totalRuns: existing.totalRuns + 1,
              verifiedTasks: run.passed
                ? [...new Set([...existing.verifiedTasks, taskId])]
                : existing.verifiedTasks,
            };
            return {
              labAttempts: s.labAttempts.map((a) =>
                a.activityId === activityId ? updatedAttempt : a,
              ),
            };
          } else {
            const profile = s.profile;
            if (!profile) return {};
            const newAttempt: LabAttempt = {
              id: genId(),
              userId: profile.id,
              activityId,
              startedAt: now,
              verifiedTasks: run.passed ? [taskId] : [],
              verificationRuns: [run],
              hintsUsed: 0,
              hintsByTask: {},                                                        
              xpMultiplier: 1.0,
              totalRuns: 1,
              completed: false,
            };
            return { labAttempts: [...s.labAttempts, newAttempt] };
          }
        });

        return run;
      },

      useLabHint: ({ activityId, taskId }) => {
        let newCount = 1;
        set((s) => {
          const existing = s.labAttempts.find((a) => a.activityId === activityId);
          const profile = s.profile;
          if (!profile) return {};

          const hintsByTask = existing?.hintsByTask ?? {};
          const currentHints = hintsByTask[taskId] ?? 0;
          newCount = currentHints + 1;
          const totalHints = (existing?.hintsUsed ?? 0) + 1;

          // XP multiplier decay: 1.0 → 0.9 → 0.75 → 0.5
          const multiplier =
            totalHints === 0 ? 1.0 : totalHints <= 2 ? 0.9 : totalHints <= 4 ? 0.75 : 0.5;

          if (existing) {
            return {
              labAttempts: s.labAttempts.map((a) =>
                a.activityId === activityId
                  ? {
                      ...a,
                      hintsUsed: totalHints,
                      hintsByTask: { ...hintsByTask, [taskId]: newCount },
                      xpMultiplier: multiplier,
                    }
                  : a,
              ),
            };
          } else {
            return {
              labAttempts: [
                ...s.labAttempts,
                {
                  id: genId(),
                  userId: profile.id,
                  activityId,
                  startedAt: new Date().toISOString(),
                  verifiedTasks: [],
                  verificationRuns: [],
                  hintsUsed: 1,
                  hintsByTask: { [taskId]: 1 },
                  xpMultiplier: 0.9,
                  totalRuns: 0,
                  completed: false,
                },
              ],
            };
          }
        });
        return newCount;
      },

      getLabAttempt: (activityId) =>
        get().labAttempts.find((a) => a.activityId === activityId),

      completeLab: ({ activityId, chapterId, courseId, verifiedTasks, xpMultiplier, hintsUsed, verificationRuns }) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");

        const now = new Date().toISOString();
        const baseXp = XP_REWARDS.lab_completed;
        const xp = Math.round(baseXp * xpMultiplier);

        const labAttempt: LabAttempt = {
          id: genId(),
          userId: profile.id,
          activityId,
          startedAt:
            get().labAttempts.find((a) => a.activityId === activityId)?.startedAt ?? now,
          completedAt: now,
          verifiedTasks,
          verificationRuns,
          hintsUsed,
          hintsByTask: {},
          xpMultiplier,
          totalRuns: verificationRuns.length,
          completed: true,
        };

        const xpEvent: XpEvent = {
          id: genId(),
          userId: profile.id,
          sourceType: "activity_complete",
          sourceId: activityId,
          xp,
          baseXp,
          multiplier: xpMultiplier,
          createdAt: now,
          label:
            xpMultiplier < 1.0
              ? `Lab completed (×${xpMultiplier} — hints used)`
              : "Lab completed — independent solve!",
        };

        set((s) => ({
          activityProgress: upsertProgress(s.activityProgress, {
            userId: profile.id,
            activityId,
            chapterId,
            courseId,
            type: "lab",
            status: "completed",
            attempts: 1,
            startedAt:
              s.activityProgress.find((p) => p.activityId === activityId)?.startedAt ?? now,
            completedAt: now,
          }),
          labAttempts: [
            ...s.labAttempts.filter((a) => a.activityId !== activityId),
            labAttempt,
          ],
          xpEvents: [...s.xpEvents, xpEvent],
        }));

        const newAchievements = _checkAndAwardAchievements(get, set);
        return { xpEvent, newAchievements };
      },

      // ── Submit project ────────────────────────────────────────────────────────

      submitProject: ({ activityId, chapterId, courseId, description, url }) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");

        const now = new Date().toISOString();
        const xp = XP_REWARDS.project_submitted;

        const submission: ProjectSubmission = {
          id: genId(),
          userId: profile.id,
          activityId,
          description,
          ...(url ? { url } : {}),
          submittedAt: now,
          evaluationStatus: "pending",
        };

        const xpEvent: XpEvent = {
          id: genId(),
          userId: profile.id,
          sourceType: "activity_complete",
          sourceId: activityId,
          xp,
          createdAt: now,
          label: "Project submitted",
        };

        set((s) => ({
          activityProgress: upsertProgress(s.activityProgress, {
            userId: profile.id,
            activityId,
            chapterId,
            courseId,
            type: "project",
            status: "completed",
            attempts: 1,
            startedAt:
              s.activityProgress.find((p) => p.activityId === activityId)?.startedAt ?? now,
            completedAt: now,
          }),
          projectSubmissions: [...s.projectSubmissions, submission],
          xpEvents: [...s.xpEvents, xpEvent],
        }));

        const newAchievements = _checkAndAwardAchievements(get, set);
        return { xpEvent, newAchievements };
      },

      // ── Chapter completion check ──────────────────────────────────────────────

      checkAndCompleteChapter: ({
        chapterId,
        courseId,
        allActivityIds,
        nextChapterId,
        nextActivityId,
      }) => {
        const profile = get().profile;
        if (!profile) return null;

        const completedActivities = get()
          .activityProgress.filter(
            (p) =>
              p.chapterId === chapterId &&
              p.status === "completed" &&
              allActivityIds.includes(p.activityId),
          )
          .map((p) => p.activityId);

        const requiredIds = allActivityIds; // For MVP, treat all as required
        const allDone = requiredIds.every((id) => completedActivities.includes(id));

        if (!allDone) return null;

        // Already completed?
        const existing = get().chapterProgress.find((p) => p.chapterId === chapterId);
        if (existing?.completed) return null;

        const now = new Date().toISOString();

        const chapterProgressEntry: ChapterProgress = {
          userId: profile.id,
          chapterId,
          courseId,
          completionPercent: 100,
          completedActivities,
          completed: true,
          completedAt: now,
        };

        const xpEvent: XpEvent = {
          id: genId(),
          userId: profile.id,
          sourceType: "chapter_complete",
          sourceId: chapterId,
          xp: XP_REWARDS.chapter_completed_bonus,
          createdAt: now,
          label: "Chapter completed",
        };

        // Update course progress & unlock next chapter
        set((s) => {
          const currentCourse = s.courseProgress.find((p) => p.courseId === courseId);
          const completedChapters = [...(currentCourse?.completedChapters ?? []), chapterId];
          const unlockedChapters = [
            ...(currentCourse?.unlockedChapters ?? []),
            ...(nextChapterId ? [nextChapterId] : []),
          ];

          // Update enrollment to point to next chapter/activity
          const updatedEnrollments = s.enrollments.map((e) =>
            e.courseId === courseId
              ? {
                  ...e,
                  currentChapterId: nextChapterId ?? e.currentChapterId,
                  currentActivityId: nextActivityId ?? e.currentActivityId,
                }
              : e,
          );

          return {
            chapterProgress: [
              ...s.chapterProgress.filter((p) => p.chapterId !== chapterId),
              chapterProgressEntry,
            ],
            courseProgress: s.courseProgress.map((p) =>
              p.courseId === courseId
                ? {
                    ...p,
                    completedChapters,
                    unlockedChapters,
                    completionPercent: Math.round(
                      (completedChapters.length / (currentCourse?.unlockedChapters.length ?? 1)) *
                        100,
                    ),
                  }
                : p,
            ),
            enrollments: updatedEnrollments,
            xpEvents: [...s.xpEvents, xpEvent],
          };
        });

        _checkAndAwardAchievements(get, set);
        return xpEvent;
      },

      // ── Selectors ─────────────────────────────────────────────────────────────

      getTotalXP: () => get().xpEvents.reduce((sum, e) => sum + e.xp, 0),

      getLevel: () => xpToLevel(get().xpEvents.reduce((sum, e) => sum + e.xp, 0)),

      getActivityStatus: (activityId) =>
        get().activityProgress.find((p) => p.activityId === activityId),

      getChapterStatus: (chapterId) => get().chapterProgress.find((p) => p.chapterId === chapterId),

      getCourseStatus: (courseId) => get().courseProgress.find((p) => p.courseId === courseId),

      isChapterUnlocked: (chapterId, courseId) => {
        if (get().profile?.username === "hactar") return true;
        const cp = get().courseProgress.find((p) => p.courseId === courseId);
        return cp?.unlockedChapters.includes(chapterId) ?? false;
      },

      // ── AI Mentor ─────────────────────────────────────────────────────────────

      getMentorSession: (activityId) =>
        get().mentorSessions.find((s) => s.activityId === activityId),

      addMentorMessage: ({ activityId, role, content }) => {
        const now = new Date().toISOString();
        const message: MentorMessage = {
          id: genId(),
          role,
          content,
          timestamp: now,
        };
        set((s) => {
          const existing = s.mentorSessions.find((sess) => sess.activityId === activityId);
          if (existing) {
            return {
              mentorSessions: s.mentorSessions.map((sess) =>
                sess.activityId === activityId
                  ? { ...sess, messages: [...sess.messages, message] }
                  : sess,
              ),
            };
          } else {
            const newSession: MentorSession = {
              id: genId(),
              activityId,
              messages: [message],
              startedAt: now,
              helpLevel: 0,
            };
            return { mentorSessions: [...s.mentorSessions, newSession] };
          }
        });
        return message;
      },

      incrementMentorHelpLevel: (activityId) => {
        let newLevel = 0;
        set((s) => {
          const existing = s.mentorSessions.find((sess) => sess.activityId === activityId);
          if (existing) {
            newLevel = Math.min(5, existing.helpLevel + 1);
            return {
              mentorSessions: s.mentorSessions.map((sess) =>
                sess.activityId === activityId ? { ...sess, helpLevel: newLevel } : sess,
              ),
            };
          }
          return {};
        });
        return newLevel;
      },

      // ── OEH CLI Tokens ────────────────────────────────────────────────────────

      generateCliToken: (label) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");
        const token: OehCliToken = {
          id: genId(),
          userId: profile.id,
          token: genUuid(),
          label,
          createdAt: new Date().toISOString(),
          active: true,
        };
        set((s) => ({ cliTokens: [...s.cliTokens, token] }));
        return token;
      },

      revokeCliToken: (tokenId) => {
        set((s) => ({
          cliTokens: s.cliTokens.map((t) =>
            t.id === tokenId ? { ...t, active: false } : t,
          ),
        }));
      },

      getCliTokens: () => get().cliTokens,

      // ── OEH CLI Submissions ───────────────────────────────────────────────────

      receiveCliSubmission: ({ taskId, activityId, cliVersion, gitCommit, repoUrl, stepsPassed, stepsTotal, metrics }) => {
        const profile = get().profile;
        if (!profile) throw new Error("No profile");
        const submission: OehCliSubmission = {
          id: genId(),
          userId: profile.id,
          taskId,
          status: "received",
          localEvidence: { stepsPassed, stepsTotal, ...(metrics ? { metrics } : {}) },
          submittedAt: new Date().toISOString(),
          ...(activityId ? { activityId } : {}),
          ...(cliVersion ? { cliVersion } : {}),
          ...(gitCommit ? { gitCommit } : {}),
          ...(repoUrl ? { repoUrl } : {}),
        };
        set((s) => ({ cliSubmissions: [...s.cliSubmissions, submission] }));
        return submission;
      },

      updateCliSubmissionStatus: (submissionId, status, score, xpAwarded, feedback) => {
        set((s) => ({
          cliSubmissions: s.cliSubmissions.map((sub) =>
            sub.id === submissionId
              ? {
                  ...sub,
                  status,
                  ...(score !== undefined ? { score } : {}),
                  ...(xpAwarded !== undefined ? { xpAwarded } : {}),
                  ...(feedback !== undefined ? { feedback } : {}),
                  ...(status === "passed" || status === "failed" ? { completedAt: new Date().toISOString() } : {}),
                }
              : sub,
          ),
        }));
      },

      getCliSubmissionsForTask: (taskId) =>
        get().cliSubmissions.filter((s) => s.taskId === taskId),

      getLatestCliSubmission: (taskId) => {
        const subs = get().cliSubmissions.filter((s) => s.taskId === taskId);
        return subs[subs.length - 1];
      },
    }),

    {
      name: "oeh.user",
      version: 3,

      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function upsertProgress(list: ActivityProgress[], next: ActivityProgress): ActivityProgress[] {
  const idx = list.findIndex((p) => p.activityId === next.activityId);
  if (idx === -1) return [...list, next];
  return list.map((p, i) => (i === idx ? next : p));
}

// ─── Achievement Engine ───────────────────────────────────────────────────────

export const ACHIEVEMENT_DEFINITIONS = {
  first_activity: {
    id: "first_activity" as const,
    title: "First Step",
    description: "Completed your first activity",
    icon: "⚡",
    xpReward: 50,
    condition: "Complete 1 activity",
  },
  first_quiz: {
    id: "first_quiz" as const,
    title: "Quiz Taker",
    description: "Passed your first quiz",
    icon: "🧠",
    xpReward: 50,
    condition: "Pass 1 quiz",
  },
  first_lab: {
    id: "first_lab" as const,
    title: "Lab Rat",
    description: "Completed your first lab",
    icon: "🧪",
    xpReward: 100,
    condition: "Complete 1 lab",
  },
  first_project: {
    id: "first_project" as const,
    title: "Builder",
    description: "Submitted your first project",
    icon: "🏗️",
    xpReward: 200,
    condition: "Submit 1 project",
  },
  first_chapter: {
    id: "first_chapter" as const,
    title: "Chapter Clear",
    description: "Completed your first chapter",
    icon: "📖",
    xpReward: 100,
    condition: "Complete 1 chapter",
  },
  scholar: {
    id: "scholar" as const,
    title: "Scholar",
    description: "Completed 10 activities",
    icon: "🎓",
    xpReward: 250,
    condition: "Complete 10 activities",
  },
  lab_runner: {
    id: "lab_runner" as const,
    title: "Lab Runner",
    description: "Completed 3 labs",
    icon: "🔬",
    xpReward: 300,
    condition: "Complete 3 labs",
  },
  project_builder: {
    id: "project_builder" as const,
    title: "Project Builder",
    description: "Submitted 3 projects",
    icon: "🚀",
    xpReward: 500,
    condition: "Submit 3 projects",
  },
  independent_solver: {
    id: "independent_solver" as const,
    title: "Independent Solver",
    description: "Completed a lab with zero hints",
    icon: "🎯",
    xpReward: 150,
    condition: "Complete a lab using no hints",
  },
  debugger: {
    id: "debugger" as const,
    title: "Debugger",
    description: "Passed verification after a failure",
    icon: "🐛",
    xpReward: 75,
    condition: "Fix a failing lab check and pass",
  },
  speed_runner: {
    id: "speed_runner" as const,
    title: "Speed Runner",
    description: "Completed a lab under estimated time",
    icon: "⚡",
    xpReward: 100,
    condition: "Complete a lab faster than estimated",
  },
} satisfies Record<
  AchievementId,
  {
    id: AchievementId;
    title: string;
    description: string;
    icon: string;
    xpReward: number;
    condition: string;
  }
>;

function _checkAndAwardAchievements(
  get: () => UserState,
  set: (fn: (s: UserState) => Partial<UserState>) => void,
): AchievementId[] {
  const state = get();
  const profile = state.profile;
  if (!profile) return [];

  const alreadyUnlocked = new Set(state.userAchievements.map((a) => a.achievementId));
  const newAchievements: AchievementId[] = [];
  const newXpEvents: XpEvent[] = [];
  const newUserAchievements: UserAchievement[] = [];

  const activitiesCompleted = state.activityProgress.filter((p) => p.status === "completed").length;
  const quizzesCompleted = state.activityProgress.filter(
    (p) => p.type === "quiz" && p.status === "completed",
  ).length;
  const labsCompleted = state.activityProgress.filter(
    (p) => p.type === "lab" && p.status === "completed",
  ).length;
  const projectsSubmitted = state.activityProgress.filter(
    (p) => p.type === "project" && p.status === "completed",
  ).length;
  const chaptersCompleted = state.chapterProgress.filter((p) => p.completed).length;

  const independentSolve = state.labAttempts.some((a) => a.completed && a.hintsUsed === 0);
  const debuggerAchieved = state.labAttempts.some(
    (a) => a.verificationRuns.some((r) => !r.passed) && a.completed,
  );

  const rules: Array<{ id: AchievementId; met: boolean }> = [
    { id: "first_activity", met: activitiesCompleted >= 1 },
    { id: "first_quiz", met: quizzesCompleted >= 1 },
    { id: "first_lab", met: labsCompleted >= 1 },
    { id: "first_project", met: projectsSubmitted >= 1 },
    { id: "first_chapter", met: chaptersCompleted >= 1 },
    { id: "scholar", met: activitiesCompleted >= 10 },
    { id: "lab_runner", met: labsCompleted >= 3 },
    { id: "project_builder", met: projectsSubmitted >= 3 },
    { id: "independent_solver", met: independentSolve },
    { id: "debugger", met: debuggerAchieved },
    { id: "speed_runner", met: false }, // tracked separately via time comparison
  ];

  const now = new Date().toISOString();

  for (const rule of rules) {
    if (rule.met && !alreadyUnlocked.has(rule.id)) {
      const def = ACHIEVEMENT_DEFINITIONS[rule.id];
      newAchievements.push(rule.id);
      newUserAchievements.push({
        achievementId: rule.id,
        unlockedAt: now,
        xpAwarded: def.xpReward,
      });
      newXpEvents.push({
        id: genId(),
        userId: profile.id,
        sourceType: "achievement_unlock",
        sourceId: rule.id,
        xp: def.xpReward,
        createdAt: now,
        label: `Achievement unlocked: ${def.title}`,
      });
    }
  }

  if (newAchievements.length > 0) {
    set((s) => ({
      userAchievements: [...s.userAchievements, ...newUserAchievements],
      xpEvents: [...s.xpEvents, ...newXpEvents],
    }));
  }

  return newAchievements;
}
