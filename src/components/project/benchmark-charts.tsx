import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const latencyData = [
  { name: "p50", before: 120, after: 42, target: 30 },
  { name: "p75", before: 180, after: 65, target: 50 },
  { name: "p90", before: 320, after: 98, target: 80 },
  { name: "p95", before: 480, after: 145, target: 120 },
  { name: "p99", before: 820, after: 280, target: 200 },
];

const throughputData = [
  { name: "1 replica", before: 12, after: 18, target: 20 },
  { name: "2 replicas", before: 20, after: 38, target: 40 },
  { name: "4 replicas", before: 32, after: 72, target: 80 },
  { name: "8 replicas", before: 50, after: 138, target: 150 },
];

const memoryData = [
  { name: "Idle", gpu: 8, cpu: 2.1 },
  { name: "50% load", gpu: 18, cpu: 3.4 },
  { name: "100% load", gpu: 22, cpu: 4.8 },
  { name: "200 req/s", gpu: 23, cpu: 5.2 },
];

const CHART_COLORS = {
  before: "var(--color-muted-foreground)",
  after: "var(--color-primary)",
  target: "var(--color-accent)",
  gpu: "var(--color-research)",
  cpu: "var(--color-info)",
};

const tooltipStyle = {
  backgroundColor: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: "8px",
  fontSize: "12px",
  fontFamily: "var(--font-mono)",
};

export function BenchmarkCharts() {
  return (
    <div className="space-y-8">
      {/* Latency */}
      <div>
        <h3 className="mb-1 type-nav text-foreground">Latency (ms) — Before vs After vs Target</h3>
        <p className="mb-4 type-caption">
          Queue-aware routing reduces tail latency 3-4× across all percentiles
        </p>
        <div className="rounded-xl border border-border bg-surface p-4">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={latencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-muted-foreground)",
                }}
              />
              <YAxis
                tick={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-muted-foreground)",
                }}
                unit="ms"
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: "var(--font-mono)" }} />
              <Line
                type="monotone"
                dataKey="before"
                name="Before"
                stroke={CHART_COLORS.before}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="after"
                name="After"
                stroke={CHART_COLORS.after}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="target"
                name="Target"
                stroke={CHART_COLORS.target}
                strokeWidth={1.5}
                strokeDasharray="5 3"
                dot={{ r: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Throughput */}
      <div>
        <h3 className="mb-1 type-nav text-foreground">Throughput (req/s) — Scaling</h3>
        <p className="mb-4 type-caption">
          Near-linear throughput scaling with queue-aware load distribution
        </p>
        <div className="rounded-xl border border-border bg-surface p-4">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={throughputData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-muted-foreground)",
                }}
              />
              <YAxis
                tick={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-muted-foreground)",
                }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: "var(--font-mono)" }} />
              <Bar
                dataKey="before"
                name="Before"
                fill={CHART_COLORS.before}
                radius={[3, 3, 0, 0]}
              />
              <Bar dataKey="after" name="After" fill={CHART_COLORS.after} radius={[3, 3, 0, 0]} />
              <Bar
                dataKey="target"
                name="Target"
                fill={CHART_COLORS.target}
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Memory */}
      <div>
        <h3 className="mb-1 type-nav text-foreground">Memory Usage (GB) — GPU vs CPU</h3>
        <p className="mb-4 type-caption">GPU memory stays below 24 GB headroom at full load</p>
        <div className="rounded-xl border border-border bg-surface p-4">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={memoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-muted-foreground)",
                }}
              />
              <YAxis
                tick={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono)",
                  fill: "var(--color-muted-foreground)",
                }}
                unit="GB"
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, fontFamily: "var(--font-mono)" }} />
              <Bar dataKey="gpu" name="GPU" fill={CHART_COLORS.gpu} radius={[3, 3, 0, 0]} />
              <Bar dataKey="cpu" name="CPU" fill={CHART_COLORS.cpu} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Key metrics summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "TTFT p50", value: "42ms", change: "-65%", positive: true },
          { label: "Throughput", value: "138 req/s", change: "+176%", positive: true },
          { label: "GPU Util", value: "91%", change: "+23%", positive: true },
          { label: "Failures", value: "0.003%", change: "-98%", positive: true },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-border bg-surface p-3 text-center">
            <p className="type-label">{m.label}</p>
            <p className="mt-1 type-heading text-foreground">{m.value}</p>
            <p className={`mt-0.5 type-cli ${m.positive ? "text-primary" : "text-danger"}`}>
              {m.change}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
