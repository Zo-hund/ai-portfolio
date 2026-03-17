import { NotesInput } from "@/components/NotesInput";
import { SummaryCard } from "@/components/SummaryCard";
import { ActionItemsTable } from "@/components/ActionItemsTable";
import { ExportButton } from "@/components/ExportButton";
import { TourOverlay, TourStep } from "@/components/TourOverlay";
import { useMeetingAnalysis } from "@/hooks/useMeetingAnalysis";
import { useState } from "react";

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Meeting Intelligence",
    context: "A two-turn Claude agent that converts raw meeting notes into a structured JSON summary validated by a Pydantic schema.",
    problem: "Meetings generate hours of unstructured notes that rarely get processed — action items get lost, owners are unclear, and nothing ships.",
    solution: "A chained prompt pipeline: Turn 1 extracts raw facts (attendees, decisions, tasks), Turn 2 synthesizes them into a typed schema with owners, priorities, and due dates.",
  },
  {
    id: "notes",
    title: "Step 1 — Paste your meeting notes",
    targetSelector: "#notes-input-section",
    context: "Any format works — messy bullet points, transcript fragments, Slack threads, email summaries.",
    problem: "Notes vary wildly in structure. Rigid parsers break on real-world input; a regex won't find 'Sarah mentioned she'd handle it by Thursday'.",
    solution: "Claude infers structure from linguistic context, not format — it reads ownership cues ('Sarah will…'), urgency language ('must ship by Friday'), and tabled topics automatically.",
  },
  {
    id: "results",
    title: "Step 2 — Review action items & export",
    targetSelector: "#action-items-section",
    context: "Structured output: meeting title, attendees, key decisions, action items with owners and priorities, next steps, and parking lot.",
    problem: "Follow-through on action items is the #1 reason meetings fail — nobody owns the output, due dates are vague, and priority is assumed.",
    solution: "Every action item gets an extracted owner, due date, and HIGH/MEDIUM/LOW priority. Export the full summary to Markdown or copy JSON to pipe into any workflow.",
  },
];

export default function App() {
  const { summary, loading, error, analyze, downloadMarkdown, copyJSON, reset } = useMeetingAnalysis();
  const [tourDone, setTourDone] = useState(false);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <TourOverlay steps={TOUR_STEPS} storageKey="tour_mi" onDone={() => setTourDone(true)} />

      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">Meeting Intelligence</h1>
            <p className="text-xs text-gray-500">Notes → Structured Action Items</p>
          </div>
          <div className="flex items-center gap-3">
            {tourDone && (
              <button
                onClick={() => { sessionStorage.removeItem("tour_mi"); window.location.reload(); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full transition-colors"
              >
                ? Tour
              </button>
            )}
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            <span className="text-xs text-gray-500">AI-Powered</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {!summary ? (
          <div className="max-w-2xl mx-auto">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold text-white mb-2">Turn notes into clarity</h2>
              <p className="text-gray-400 text-sm">
                Paste raw meeting notes. Get a structured summary, action items, and decisions in seconds.
              </p>
            </div>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}
            <div id="notes-input-section" className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <NotesInput onAnalyze={analyze} loading={loading} />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Analysis Complete</h2>
              <div className="flex items-center gap-3">
                <ExportButton
                  summary={summary}
                  onDownloadMarkdown={downloadMarkdown}
                  onCopyJSON={copyJSON}
                />
                <button
                  onClick={reset}
                  className="px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-gray-200 border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  New Analysis
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                <SummaryCard summary={summary} />
              </div>
              <div id="action-items-section" className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                <ActionItemsTable items={summary.action_items} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
