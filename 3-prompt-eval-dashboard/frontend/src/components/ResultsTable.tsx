import { PromptResult } from "@/lib/api";

interface Props {
  results: PromptResult[];
}

export function ResultsTable({ results }: Props) {
  if (!results.length) return null;

  // Group by input
  const byInput = results.reduce((acc, r) => {
    const key = r.input;
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {} as Record<string, PromptResult[]>);

  const labels = [...new Set(results.map((r) => `${r.prompt_label} / ${r.model}`))];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="text-left text-gray-500 border-b border-gray-700">
            <th className="pb-2 pr-4 font-medium min-w-32">Input</th>
            {labels.map((l) => (
              <th key={l} className="pb-2 pr-4 font-medium min-w-48">
                <span className="text-indigo-400">{l.split(" / ")[0]}</span>
                <span className="text-gray-600"> / {l.split(" / ")[1]}</span>
              </th>
            ))}
            <th className="pb-2 font-medium">Winner</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {Object.entries(byInput).map(([input, rowResults]) => {
            const winner = rowResults.reduce((best, r) =>
              r.similarity > best.similarity ? r : best
            , rowResults[0]);

            return (
              <tr key={input}>
                <td className="py-3 pr-4 text-gray-400 align-top">{input}</td>
                {labels.map((label) => {
                  const [promptLabel, model] = label.split(" / ");
                  const r = rowResults.find((x) => x.prompt_label === promptLabel && x.model === model);
                  if (!r) return <td key={label} className="py-3 pr-4 text-gray-600">—</td>;
                  return (
                    <td key={label} className="py-3 pr-4 align-top">
                      <p className="text-gray-200 mb-1 leading-relaxed">{r.output}</p>
                      <div className="flex flex-wrap gap-2 text-gray-500">
                        <span>{r.latency_ms.toFixed(0)}ms</span>
                        <span>${r.cost_usd.toFixed(5)}</span>
                        {r.similarity > 0 && <span className="text-green-400">{(r.similarity * 100).toFixed(0)}% sim</span>}
                        {r.quality_score && <span className="text-yellow-400">Q:{r.quality_score}/5</span>}
                      </div>
                    </td>
                  );
                })}
                <td className="py-3 align-top">
                  <span className="px-2 py-0.5 rounded text-xs bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                    {winner.prompt_label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
