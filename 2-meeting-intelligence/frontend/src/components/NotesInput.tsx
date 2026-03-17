import { useState } from "react";

const SAMPLE_NOTES = `Q1 Planning Meeting - March 17, 2026
Attendees: Sarah (PM), Marcus (Engineering Lead), Priya (Design), Jordan (Data)

We kicked off the Q1 planning session at 10am. Sarah opened by reviewing the roadmap priorities.

Key topics discussed:
- The new user dashboard needs to ship before end of April. Marcus said his team can handle it but needs the final designs from Priya by March 25th.
- Priya confirmed she can have mockups done by March 22nd, which gives a 3-day buffer.
- Jordan raised concerns about data pipeline reliability. Two incidents last month caused dashboard delays. Jordan will audit the pipeline and write up a fix proposal by March 20.
- We agreed to add monitoring alerts to the pipeline as a high priority item. Marcus will assign someone this week.
- The mobile app redesign was tabled — we don't have bandwidth this quarter. Will revisit in Q2 planning.
- Sarah mentioned the board wants a demo of AI features by April 15. This is hard deadline.

Decisions made:
1. Dashboard ships April 28 (hard deadline)
2. Mobile redesign deferred to Q2
3. AI demo for board: April 15

Next: Marcus to send updated sprint plan by Friday. Everyone to review and respond by Monday.`;

interface Props {
  onAnalyze: (notes: string) => void;
  loading: boolean;
}

export function NotesInput({ onAnalyze, loading }: Props) {
  const [notes, setNotes] = useState("");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">Meeting Notes</label>
        <button
          type="button"
          onClick={() => setNotes(SAMPLE_NOTES)}
          className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Load sample notes
        </button>
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Paste your meeting notes here..."
        rows={16}
        className="w-full rounded-lg bg-gray-900 border border-gray-700 text-gray-100 placeholder-gray-600 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">{notes.length.toLocaleString()} characters</span>
        <button
          onClick={() => notes.trim() && onAnalyze(notes)}
          disabled={loading || !notes.trim()}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing...
            </>
          ) : (
            "Analyze Meeting"
          )}
        </button>
      </div>
    </div>
  );
}
