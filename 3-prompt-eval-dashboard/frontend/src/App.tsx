import { useState } from "react";
import { PromptEditor } from "@/components/PromptEditor";
import { ResultsTable } from "@/components/ResultsTable";
import { MetricsChart } from "@/components/MetricsChart";
import { TourOverlay, TourStep } from "@/components/TourOverlay";
import { useEvalRunner } from "@/hooks/useEvalRunner";

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to the Prompt Eval Dashboard",
    context: "A systematic prompt × model evaluation framework — the tool AI engineers use to stop guessing and start measuring.",
    problem: "'Which prompt is better?' is typically answered by gut feel and ad-hoc tests, burning API credits with no reproducible record.",
    solution: "Run any set of prompts across Claude models on a labeled dataset. Get latency (ms), cost ($), and semantic similarity scores to make the decision objective and auditable.",
  },
  {
    id: "editor",
    title: "Step 1 — Configure prompts & models",
    targetSelector: "#prompt-editor-section",
    context: "A/B test prompt variants against multiple Claude models simultaneously on your own dataset.",
    problem: "Prompt engineering is collaborative guesswork — teams bikeshed over wording with no ground truth, and 'it feels better' isn't a ship criteria.",
    solution: "Write Prompt A and Prompt B with different system instructions, check Sonnet + Haiku, paste your labeled test cases, and run — the numbers pick the winner.",
  },
  {
    id: "results",
    title: "Step 2 — Read the results",
    targetSelector: "#results-section",
    context: "Side-by-side comparison table + radar chart across 5 dimensions: speed, cost efficiency, similarity, quality, and output length.",
    problem: "Evaluation is usually subjective, slow, and non-reproducible — what feels right in dev may not hold across a full test set.",
    solution: "Each row shows latency, cost, and semantic similarity vs. expected output. The radar chart visualizes tradeoffs visually. The winner badge marks the highest-similarity response — no debate needed.",
  },
];

export default function App() {
  const { run, loading, error, execute } = useEvalRunner();
  const [tourDone, setTourDone] = useState(false);

  const isComplete = run?.status === "completed";

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <TourOverlay steps={TOUR_STEPS} storageKey="tour_eval" onDone={() => setTourDone(true)} />

      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">Prompt Eval Dashboard</h1>
            <p className="text-xs text-gray-500">Compare prompts and models on quality, cost, and latency</p>
          </div>
          <div className="flex items-center gap-3">
            {tourDone && (
              <button
                onClick={() => { sessionStorage.removeItem("tour_eval"); window.location.reload(); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full transition-colors"
              >
                ? Tour
              </button>
            )}
            {run && (
              <div className={`flex items-center gap-2 text-xs px-3 py-1 rounded-full border ${
                run.status === "completed" ? "border-green-500/30 bg-green-500/10 text-green-400" :
                run.status === "running" ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-400" :
                "border-gray-700 text-gray-500"
              }`}>
                {run.status === "running" && (
                  <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                Run #{run.run_id} — {run.status}
                {isComplete && ` (${run.results.length} results)`}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">{error}</div>
        )}

        <div id="prompt-editor-section" className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-sm font-semibold text-gray-300 mb-6">Configure Evaluation</h2>
          <PromptEditor onRun={execute} loading={loading} />
        </div>

        {isComplete && run.results.length > 0 && (
          <>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-sm font-semibold text-gray-300 mb-6">Results</h2>
              <MetricsChart results={run.results} />
            </div>

            <div id="results-section" className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <h2 className="text-sm font-semibold text-gray-300 mb-6">Output Comparison</h2>
              <ResultsTable results={run.results} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
