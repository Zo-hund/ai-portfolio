import { MeetingSummary } from "@/lib/api";

interface Props {
  summary: MeetingSummary;
}

export function SummaryCard({ summary }: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">{summary.title}</h2>
        <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-400">
          {summary.date && <span>📅 {summary.date}</span>}
          {summary.attendees.length > 0 && (
            <span>👥 {summary.attendees.join(", ")}</span>
          )}
        </div>
      </div>

      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wide mb-2">Executive Summary</h3>
        <p className="text-gray-300 text-sm leading-relaxed">{summary.executive_summary}</p>
      </div>

      {summary.key_decisions.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-purple-400 uppercase tracking-wide mb-3">Key Decisions</h3>
          <ul className="space-y-2">
            {summary.key_decisions.map((d, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-purple-400 mt-0.5">✓</span>
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.next_steps.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-cyan-400 uppercase tracking-wide mb-3">Next Steps</h3>
          <ol className="space-y-2">
            {summary.next_steps.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300">
                <span className="text-cyan-400 font-mono text-xs mt-0.5">{i + 1}.</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      )}

      {summary.parking_lot.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-yellow-400 uppercase tracking-wide mb-3">Parking Lot</h3>
          <ul className="space-y-1">
            {summary.parking_lot.map((item, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-400">
                <span>⏸</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
