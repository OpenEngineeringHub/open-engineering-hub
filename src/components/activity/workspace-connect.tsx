/**
 * WorkspaceConnect
 *
 * The dialog / panel shown on Lab and Project activity pages.
 * Lets the user choose their workspace (Local / Codespace / DevContainer),
 * shows the Task ID, and displays CLI submission status.
 */

import { useState } from "react";
import { Monitor, Cloud, Box, Copy, Check, Terminal, ExternalLink, ChevronDown, ChevronUp, Zap, AlertCircle, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUserStore } from "@/store/user-store";
import { useSubmissionPoller } from "@/hooks/use-submission-poller";
import type { OehTaskType } from "@/lib/oeh-protocol";
import type { OehCliSubmissionStatus } from "@/lib/types/user";

// ─── Props ────────────────────────────────────────────────────────────────────

type WorkspaceConnectProps = {
  taskId: string; // e.g. "ie-ch03-lab-001"
  taskType: OehTaskType;
  taskTitle: string;
  /** GitHub template repo path for Codespace (optional) */
  codespacesRepo?: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function statusColor(status: OehCliSubmissionStatus): string {
  switch (status) {
    case "passed": return "text-green-400";
    case "failed": return "text-red-400";
    case "partial": return "text-yellow-400";
    case "running": return "text-blue-400";
    default: return "text-muted-foreground";
  }
}

function statusIcon(status: OehCliSubmissionStatus) {
  switch (status) {
    case "passed": return <CheckCircle2 className="size-4 text-green-400" />;
    case "failed": return <AlertCircle className="size-4 text-red-400" />;
    case "partial": return <AlertCircle className="size-4 text-yellow-400" />;
    case "running": return <Clock className="size-4 text-blue-400 animate-pulse" />;
    default: return <Clock className="size-4 text-muted-foreground" />;
  }
}

function statusLabel(status: OehCliSubmissionStatus): string {
  switch (status) {
    case "received": return "Submission received — verifying…";
    case "running": return "Authoritative verification running…";
    case "passed": return "All checks passed ✓";
    case "partial": return "Partially verified";
    case "failed": return "Verification failed";
    case "error": return "Verification error";
  }
}

// ─── CopyButton ───────────────────────────────────────────────────────────────

function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button
      onClick={handleCopy}
      className={cn(
        "flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-colors",
        "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      {copied ? <Check className="size-3.5 text-green-400" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

// ─── CodeBlock ────────────────────────────────────────────────────────────────

function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="group relative rounded-lg border border-border bg-[#0d0d0d] font-mono">
      {label && (
        <div className="border-b border-border px-3 py-1.5 text-[10px] text-muted-foreground">
          {label}
        </div>
      )}
      <div className="flex items-start justify-between gap-2 px-3 py-2.5">
        <code className="text-xs leading-relaxed text-foreground/90 whitespace-pre-wrap break-all">
          {code}
        </code>
        <CopyButton text={code} className="shrink-0 opacity-0 group-hover:opacity-100" />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function WorkspaceConnect({ taskId, taskType, taskTitle, codespacesRepo }: WorkspaceConnectProps) {
  const [selectedMode, setSelectedMode] = useState<"local" | "codespace" | "devcontainer" | null>(null);
  const [showInstallSteps, setShowInstallSteps] = useState(false);

  const latestSubmission = useUserStore((s) => s.getLatestCliSubmission(taskId));

  // Real-time polling — stops automatically when terminal state is reached
  useSubmissionPoller(taskId);

  const isPolling = latestSubmission &&
    (latestSubmission.status === "received" || latestSubmission.status === "running");

  const codespacesUrl = codespacesRepo
    ? `https://codespaces.new/${codespacesRepo}?quickstart=1`
    : `https://github.com/codespaces/new?template_repository=open-engineering-hub%2Foeh-workspace&ref=main`;

  return (
    <div className="space-y-4">
      {/* Task ID badge */}
      <div className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
          <Terminal className="size-4 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            OEH Task ID
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <code className="font-mono text-sm font-semibold text-foreground">{taskId}</code>
            <CopyButton text={taskId} />
          </div>
        </div>
        {latestSubmission && (
          <div className="flex items-center gap-1.5">
            {isPolling
              ? <RefreshCw className="size-4 text-blue-400 animate-spin" />
              : statusIcon(latestSubmission.status)
            }
            <span className={cn("text-xs font-medium", statusColor(latestSubmission.status))}>
              {isPolling ? "Verifying…" : latestSubmission.status === "passed" ? "Verified" : latestSubmission.status}
            </span>
          </div>
        )}
      </div>

      {/* Latest submission status */}
      {latestSubmission && (
        <div
          className={cn(
            "rounded-xl border p-4 text-sm",
            latestSubmission.status === "passed"
              ? "border-green-500/20 bg-green-500/5"
              : latestSubmission.status === "failed"
                ? "border-red-500/20 bg-red-500/5"
                : "border-blue-500/20 bg-blue-500/5",
          )}
        >
          <div className="flex items-center gap-2">
            {statusIcon(latestSubmission.status)}
            <p className={cn("font-medium", statusColor(latestSubmission.status))}>
              {statusLabel(latestSubmission.status)}
            </p>
          </div>
          {latestSubmission.localEvidence && (
            <p className="mt-1 text-xs text-muted-foreground">
              Local checks: {latestSubmission.localEvidence.stepsPassed}/{latestSubmission.localEvidence.stepsTotal} passed
              {latestSubmission.gitCommit && ` · commit ${latestSubmission.gitCommit.slice(0, 7)}`}
            </p>
          )}
          {latestSubmission.score !== undefined && (
            <p className="mt-1 text-xs text-muted-foreground">
              Score: {latestSubmission.score}/100
              {latestSubmission.xpAwarded ? ` · +${latestSubmission.xpAwarded} XP` : ""}
            </p>
          )}
          {latestSubmission.feedback && (
            <p className="mt-2 text-xs text-muted-foreground">{latestSubmission.feedback}</p>
          )}
        </div>
      )}

      {/* Workspace mode selector */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Choose Your Workspace
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {/* Local */}
          <button
            onClick={() => setSelectedMode(selectedMode === "local" ? null : "local")}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
              selectedMode === "local"
                ? "border-primary/40 bg-primary/5"
                : "border-border bg-elevated hover:border-border-strong",
            )}
          >
            <div className="flex w-full items-center justify-between">
              <Monitor className="size-4 text-foreground" />
              <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                Recommended
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Local Machine</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Install OEH CLI, verify &amp; submit locally.
              </p>
            </div>
          </button>

          {/* Codespace */}
          <button
            onClick={() => setSelectedMode(selectedMode === "codespace" ? null : "codespace")}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
              selectedMode === "codespace"
                ? "border-primary/40 bg-primary/5"
                : "border-border bg-elevated hover:border-border-strong",
            )}
          >
            <div className="flex w-full items-center justify-between">
              <Cloud className="size-4 text-foreground" />
              <span className="rounded-full bg-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                120h/mo free
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">GitHub Codespaces</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Browser-based Linux. Uses your GitHub quota.
              </p>
            </div>
          </button>

          {/* Dev Container */}
          <button
            onClick={() => setSelectedMode(selectedMode === "devcontainer" ? null : "devcontainer")}
            className={cn(
              "flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all",
              selectedMode === "devcontainer"
                ? "border-primary/40 bg-primary/5"
                : "border-border bg-elevated hover:border-border-strong",
            )}
          >
            <div className="flex w-full items-center justify-between">
              <Box className="size-4 text-foreground" />
              <span className="rounded-full bg-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
                Docker needed
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">VS Code + Docker</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Dev container on your machine.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Local setup instructions */}
      {selectedMode === "local" && (
        <div className="space-y-3 rounded-xl border border-border bg-elevated p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Local Setup</p>
            <button
              onClick={() => setShowInstallSteps(!showInstallSteps)}
              className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {showInstallSteps ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              {showInstallSteps ? "Hide steps" : "Show install steps"}
            </button>
          </div>

          {showInstallSteps && (
            <div className="space-y-3 border-t border-border pt-3">
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">1. Install OEH CLI (Go required)</p>
                <CodeBlock code="go install github.com/open-engineering-hub/oeh-cli@latest" />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">2. Login with your token</p>
                <CodeBlock code="oeh login" />
                <p className="mt-1 text-xs text-muted-foreground">
                  Get your token from{" "}
                  <a href="/workspace" className="text-primary underline-offset-2 hover:underline">
                    Settings → CLI Token
                  </a>
                </p>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">3. Check your environment</p>
                <CodeBlock code="oeh doctor" />
              </div>
            </div>
          )}

          <div className="border-t border-border pt-3">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Start this task</p>
            <CodeBlock
              code={`oeh task start ${taskId}`}
              label="Run in your terminal"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Verify your work</p>
            <CodeBlock code="oeh verify" label="After completing tasks" />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Submit to platform</p>
            <CodeBlock code="oeh submit" label="When all checks pass" />
          </div>
        </div>
      )}

      {/* Codespace setup */}
      {selectedMode === "codespace" && (
        <div className="space-y-3 rounded-xl border border-border bg-elevated p-4">
          <p className="text-sm font-semibold text-foreground">Open in GitHub Codespaces</p>
          <p className="text-xs text-muted-foreground">
            A pre-configured Linux environment with OEH CLI and all required tools will launch in your browser.
            This uses your GitHub account's free Codespaces quota (120 core-hours/month for personal accounts).
          </p>
          <a
            href={codespacesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
          >
            <ExternalLink className="size-4" />
            Open in Codespace
          </a>
          <p className="text-xs text-muted-foreground">
            Once the Codespace loads, the OEH CLI will already be installed.
            Run <code className="rounded bg-border px-1 py-0.5 font-mono text-xs">oeh login</code> and paste your token.
          </p>
          <div className="border-t border-border pt-3">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Start task after login</p>
            <CodeBlock code={`oeh task start ${taskId}`} />
          </div>
        </div>
      )}

      {/* Dev Container setup */}
      {selectedMode === "devcontainer" && (
        <div className="space-y-3 rounded-xl border border-border bg-elevated p-4">
          <p className="text-sm font-semibold text-foreground">VS Code + Dev Container</p>
          <p className="text-xs text-muted-foreground">
            Clone the OEH workspace repo, open it in VS Code, and reopen in the Dev Container.
            Docker Desktop must be running.
          </p>
          <div className="space-y-2">
            <CodeBlock code="git clone https://github.com/open-engineering-hub/oeh-workspace" label="1. Clone repo" />
            <CodeBlock code="code oeh-workspace" label="2. Open in VS Code" />
            <p className="text-xs text-muted-foreground">
              3. VS Code will prompt: <em>"Reopen in Container"</em> — click it and wait for setup.
            </p>
            <CodeBlock code={`oeh login\noeh task start ${taskId}`} label="4. Inside container" />
          </div>
        </div>
      )}

      {/* No workspace selected yet — quick start hint */}
      {!selectedMode && !latestSubmission && (
        <div className="flex items-start gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
          <Zap className="size-4 shrink-0 text-yellow-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Use the OEH CLI to verify and submit this {taskType === "lab" ? "lab" : "project"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose a workspace above, then run{" "}
              <code className="rounded bg-border px-1 font-mono text-xs">oeh task start {taskId}</code>{" "}
              in your terminal to begin.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
