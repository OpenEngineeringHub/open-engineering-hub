import { useState } from "react";
import { Terminal, Code, ScrollText, CheckCircle2, Play, Copy, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type PlayTab = "terminal" | "code" | "logs" | "validation";

const terminalLines = [
  { text: "$ cargo build --release", type: "cmd" },
  { text: "   Compiling router v0.1.0", type: "out" },
  { text: "   Compiling axum v0.7.5", type: "out" },
  { text: "    Finished release [optimized] target(s) in 12.4s", type: "success" },
  { text: "$ ./target/release/router --config config.toml", type: "cmd" },
  { text: "2026-08-09T12:00:00Z INFO  router: Starting on 0.0.0.0:8080", type: "info" },
  { text: "2026-08-09T12:00:00Z INFO  router: Polling replicas every 250ms", type: "info" },
  { text: "2026-08-09T12:00:01Z INFO  router: replica-0 queue=0 healthy=true", type: "info" },
  { text: "2026-08-09T12:00:01Z INFO  router: replica-1 queue=0 healthy=true", type: "info" },
];

const sampleCode = `use axum::{Router, routing::post, extract::State};
use std::sync::Arc;

#[tokio::main]
async fn main() {
    let state = Arc::new(RouterState::new(config).await);
    
    let app = Router::new()
        .route("/v1/chat/completions", post(handle_request))
        .with_state(state);
    
    axum::serve(listener, app).await.unwrap();
}

async fn handle_request(
    State(state): State<Arc<RouterState>>,
    req: Json<ChatRequest>,
) -> impl IntoResponse {
    // Pick the least-loaded replica
    let replica = state.select_replica().await;
    state.forward(replica, req).await
}`;

const logs = [
  { time: "12:00:01", level: "INFO", msg: "Request routed to replica-0 (queue=0)" },
  { time: "12:00:01", level: "INFO", msg: "SSE stream established, TTFT=38ms" },
  { time: "12:00:02", level: "INFO", msg: "Request routed to replica-1 (queue=1)" },
  { time: "12:00:02", level: "WARN", msg: "replica-0 queue depth=3, backpressure applied" },
  { time: "12:00:03", level: "INFO", msg: "replica-0 queue drained, routing resumed" },
  { time: "12:00:05", level: "INFO", msg: "Throughput: 42 req/s, p50_ttft=41ms" },
];

const validations = [
  { id: "v1", label: "Health check endpoint returns 200", done: true },
  { id: "v2", label: "Queue depth polling interval ≤ 300ms", done: true },
  { id: "v3", label: "Latency p50 < 50ms under 10 req/s", done: true },
  { id: "v4", label: "Failover to healthy replica within 1s", done: true },
  { id: "v5", label: "SSE stream preserved on reroute", done: false },
  { id: "v6", label: "Load test: 100 req/s sustained 5min", done: false },
  { id: "v7", label: "Autoscaling trigger at queue=5", done: false },
];

export function PlaygroundPanel() {
  const [tab, setTab] = useState<PlayTab>("terminal");

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-terminal">
      {/* Tab bar */}
      <div className="flex items-center gap-0.5 border-b border-border/50 px-2 pt-1.5">
        {(
          [
            { id: "terminal", label: "Terminal", icon: Terminal },
            { id: "code", label: "Code", icon: Code },
            { id: "logs", label: "Logs", icon: ScrollText },
            { id: "validation", label: "Validation", icon: CheckCircle2 },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-t-lg px-3 py-1.5 type-cli transition-colors duration-150",
              tab === t.id
                ? "bg-background/10 text-terminal-foreground"
                : "text-terminal-foreground/50 hover:text-terminal-foreground/80",
            )}
          >
            <t.icon className="size-3.5" strokeWidth={1.75} />
            {t.label}
          </button>
        ))}
        {tab === "terminal" && (
          <button
            type="button"
            className="ml-auto mb-1 flex items-center gap-1 rounded-md px-2 py-1 type-cli text-terminal-foreground/50 hover:text-primary transition-colors duration-150"
          >
            <Play className="size-3" strokeWidth={1.75} />
            Run
          </button>
        )}
      </div>

      {/* Terminal */}
      {tab === "terminal" && (
        <div className="h-64 overflow-y-auto p-4 font-mono text-xs">
          {terminalLines.map((line, i) => (
            <div
              key={i}
              className={cn(
                "leading-relaxed",
                line.type === "cmd"
                  ? "text-terminal-foreground"
                  : line.type === "success"
                    ? "text-primary"
                    : line.type === "info"
                      ? "text-accent"
                      : "text-terminal-foreground/70",
              )}
            >
              {line.text}
            </div>
          ))}
          <div className="mt-1 flex items-center gap-1 text-terminal-foreground">
            <span>$</span>
            <span className="inline-block h-4 w-2 animate-pulse bg-terminal-foreground/70" />
          </div>
        </div>
      )}

      {/* Code */}
      {tab === "code" && (
        <div className="relative">
          <button
            type="button"
            aria-label="Copy code"
            className="absolute right-3 top-3 rounded-md border border-border/40 bg-background/10 p-1.5 text-terminal-foreground/50 transition-colors duration-150 hover:text-terminal-foreground"
          >
            <Copy className="size-3.5" strokeWidth={1.75} />
          </button>
          <pre className="h-64 overflow-auto p-4 font-mono text-xs text-terminal-foreground/90">
            <code>{sampleCode}</code>
          </pre>
        </div>
      )}

      {/* Logs */}
      {tab === "logs" && (
        <div className="h-64 overflow-y-auto p-4">
          {logs.map((l, i) => (
            <div key={i} className="flex gap-3 font-mono text-xs leading-relaxed">
              <span className="shrink-0 text-terminal-foreground/40">{l.time}</span>
              <span
                className={cn(
                  "shrink-0 w-10",
                  l.level === "INFO"
                    ? "text-primary"
                    : l.level === "WARN"
                      ? "text-warning"
                      : "text-danger",
                )}
              >
                {l.level}
              </span>
              <span className="text-terminal-foreground/80">{l.msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Validation */}
      {tab === "validation" && (
        <div className="h-64 overflow-y-auto p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="type-cli text-terminal-foreground/60">
              {validations.filter((v) => v.done).length}/{validations.length} checks passing
            </span>
            <button
              type="button"
              className="flex items-center gap-1 rounded-md bg-primary/20 px-2.5 py-1 type-cli text-primary hover:bg-primary/30 transition-colors duration-150"
            >
              <Play className="size-3" strokeWidth={1.75} />
              Validate All
            </button>
          </div>
          <ul className="space-y-1.5">
            {validations.map((v) => (
              <li key={v.id} className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "size-4 shrink-0 flex items-center justify-center rounded-sm",
                    v.done ? "bg-primary/20" : "bg-border/30",
                  )}
                >
                  {v.done ? (
                    <CheckCircle2 className="size-3 text-primary" strokeWidth={2} />
                  ) : (
                    <span className="size-2 rounded-sm border border-border/50" />
                  )}
                </span>
                <span
                  className={cn(
                    "type-cli",
                    v.done ? "text-terminal-foreground/80" : "text-terminal-foreground/40",
                  )}
                >
                  {v.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
