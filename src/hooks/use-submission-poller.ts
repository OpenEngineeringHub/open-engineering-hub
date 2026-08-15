/**
 * useSubmissionPoller
 *
 * Polls the OEH Engine API for submission status updates and syncs them
 * into the Zustand user store.
 *
 * Usage:
 *   useSubmissionPoller(taskId)   // Call once per task page
 *
 * Behaviour:
 * - Finds the latest "received" or "running" submission for the task
 * - Polls every POLL_INTERVAL_MS until terminal state (passed/failed/partial/error)
 * - Updates store via updateCliSubmissionStatus on every change
 * - Automatically stops polling when terminal state is reached
 */

import { useEffect, useRef } from "react";
import { useUserStore } from "@/store/user-store";

const POLL_INTERVAL_MS = 3_000;   // poll every 3 seconds
const MAX_POLLS = 60;             // stop after 3 minutes to avoid runaway requests

const TERMINAL_STATES = new Set(["passed", "failed", "partial", "error"]);

/** Engine API response shape for GET /api/submissions/:id */
type EngineSubmissionResponse = {
  submission_id: string;
  task_id: string;
  status: "received" | "running" | "passed" | "failed" | "partial" | "error";
  score?: number;
  xp_awarded?: number;
  feedback?: string;
  visible_checks?: Array<{ id: string; passed: boolean; label: string }>;
  evaluated_at?: string;
};

const ENGINE_URL = (import.meta.env["VITE_OEH_ENGINE_URL"] as string | undefined) ?? "http://localhost:8787";

async function fetchSubmissionStatus(submissionId: string): Promise<EngineSubmissionResponse | null> {
  try {
    const res = await fetch(`${ENGINE_URL}/api/submissions/${submissionId}`, {
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as EngineSubmissionResponse;
  } catch {
    return null;
  }
}

export function useSubmissionPoller(taskId: string | undefined): void {
  const latestSubmission = useUserStore((s) =>
    taskId ? s.getLatestCliSubmission(taskId) : undefined,
  );
  const updateStatus = useUserStore((s) => s.updateCliSubmissionStatus);
  const pollCount = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Only start polling if there is a submission in a non-terminal state
    if (!latestSubmission) return;
    if (TERMINAL_STATES.has(latestSubmission.status)) return;
    if (!latestSubmission.submissionId) return;

    const submissionId = latestSubmission.submissionId;
    pollCount.current = 0;

    function stopPolling() {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    async function poll() {
      pollCount.current += 1;

      if (pollCount.current > MAX_POLLS) {
        stopPolling();
        // Mark as error so we stop polling forever
        updateStatus(submissionId, "error", undefined, undefined, "Verification timed out. Try submitting again.");
        return;
      }

      const data = await fetchSubmissionStatus(submissionId);
      if (!data) return; // Network error — keep retrying

      updateStatus(
        submissionId,
        data.status,
        data.score,
        data.xp_awarded,
        data.feedback,
      );

      if (TERMINAL_STATES.has(data.status)) {
        stopPolling();
      }
    }

    // Immediate first poll, then interval
    void poll();
    intervalRef.current = setInterval(() => void poll(), POLL_INTERVAL_MS);

    return () => {
      stopPolling();
    };
  }, [latestSubmission?.submissionId, latestSubmission?.status, updateStatus]);
}
