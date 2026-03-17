import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";
import { PromptResult } from "@/lib/api";

interface Props {
  results: PromptResult[];
}

function avg(nums: number[]) {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

export function MetricsChart({ results }: Props) {
  if (!results.length) return null;

  // Aggregate by prompt+model
  const groups = results.reduce((acc, r) => {
    const key = `${r.prompt_label} / ${r.model.split("-").slice(1, 3).join("-")}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {} as Record<string, PromptResult[]>);

  const barData = Object.entries(groups).map(([label, rs]) => ({
    label,
    "Avg Latency (ms)": Math.round(avg(rs.map((r) => r.latency_ms))),
    "Avg Cost (×1000 $)": Math.round(avg(rs.map((r) => r.cost_usd)) * 1000 * 100) / 100,
  }));

  const radarData = [
    { metric: "Speed", ...Object.fromEntries(Object.entries(groups).map(([k, rs]) => [k, Math.max(0, 100 - avg(rs.map((r) => r.latency_ms)) / 50)])) },
    { metric: "Cost Efficiency", ...Object.fromEntries(Object.entries(groups).map(([k, rs]) => [k, Math.max(0, 100 - avg(rs.map((r) => r.cost_usd)) * 10000)])) },
    { metric: "Similarity", ...Object.fromEntries(Object.entries(groups).map(([k, rs]) => [k, avg(rs.map((r) => r.similarity)) * 100])) },
    { metric: "Quality", ...Object.fromEntries(Object.entries(groups).map(([k, rs]) => [k, avg(rs.filter((r) => r.quality_score).map((r) => r.quality_score!)) * 20])) },
    { metric: "Output Length", ...Object.fromEntries(Object.entries(groups).map(([k, rs]) => [k, Math.min(100, avg(rs.map((r) => r.output_tokens)) / 5)])) },
  ];

  const COLORS = ["#6366F1", "#06B6D4", "#8B5CF6"];
  const labels = Object.keys(groups);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Latency & Cost Comparison</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData}>
            <XAxis dataKey="label" tick={{ fill: "#6B7280", fontSize: 10 }} tickLine={false} />
            <YAxis tick={{ fill: "#6B7280", fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: "#111827", border: "1px solid #1F2937", borderRadius: 8 }} labelStyle={{ color: "#E5E7EB" }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Bar dataKey="Avg Latency (ms)" fill="#6366F1" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Avg Cost (×1000 $)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Multi-Metric Radar</h4>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#1F2937" />
            <PolarAngleAxis dataKey="metric" tick={{ fill: "#6B7280", fontSize: 10 }} />
            {labels.map((label, i) => (
              <Radar key={label} name={label} dataKey={label} stroke={COLORS[i % COLORS.length]} fill={COLORS[i % COLORS.length]} fillOpacity={0.15} />
            ))}
            <Legend wrapperStyle={{ fontSize: 10 }} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
