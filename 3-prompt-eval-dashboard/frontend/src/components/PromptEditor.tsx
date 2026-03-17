import { useState } from "react";
import { PromptConfig, EvalCase } from "@/lib/api";

const SAMPLE_DATASET: EvalCase[] = [
  { input: "What is the capital of France?", expected: "Paris" },
  { input: "Explain machine learning in one sentence.", expected: "Machine learning is a type of AI that enables systems to learn and improve from data without being explicitly programmed." },
  { input: "What does API stand for?", expected: "Application Programming Interface" },
];

const DEFAULT_PROMPTS: PromptConfig[] = [
  { label: "Prompt A", system: "You are a helpful assistant. Be concise.", user: "{{input}}" },
  { label: "Prompt B", system: "You are an expert assistant. Provide detailed, accurate answers.", user: "Answer this question thoroughly: {{input}}" },
];

interface Props {
  onRun: (prompts: PromptConfig[], models: string[], dataset: EvalCase[], useJudge: boolean) => void;
  loading: boolean;
}

export function PromptEditor({ onRun, loading }: Props) {
  const [prompts, setPrompts] = useState<PromptConfig[]>(DEFAULT_PROMPTS);
  const [models, setModels] = useState<string[]>(["claude-sonnet-4-6"]);
  const [datasetText, setDatasetText] = useState(
    SAMPLE_DATASET.map((c) => JSON.stringify(c)).join("\n")
  );
  const [useJudge, setUseJudge] = useState(false);

  function updatePrompt(i: number, field: keyof PromptConfig, value: string) {
    setPrompts((prev) => prev.map((p, idx) => idx === i ? { ...p, [field]: value } : p));
  }

  function addPrompt() {
    if (prompts.length < 3) {
      setPrompts((prev) => [...prev, { label: `Prompt ${String.fromCharCode(65 + prev.length)}`, system: "You are a helpful assistant.", user: "{{input}}" }]);
    }
  }

  function removePrompt(i: number) {
    setPrompts((prev) => prev.filter((_, idx) => idx !== i));
  }

  function parseDataset(): EvalCase[] {
    return datasetText.split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  function handleRun() {
    try {
      const dataset = parseDataset();
      onRun(prompts, models, dataset, useJudge);
    } catch (e) {
      alert("Invalid dataset format. Each line must be valid JSON with an 'input' field.");
    }
  }

  const AVAILABLE_MODELS = ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"];

  return (
    <div className="space-y-6">
      {/* Prompts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-300">Prompts</h3>
          {prompts.length < 3 && (
            <button onClick={addPrompt} className="text-xs text-indigo-400 hover:text-indigo-300">+ Add Prompt</button>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {prompts.map((prompt, i) => (
            <div key={i} className="bg-gray-800 rounded-lg border border-gray-700 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <input
                  value={prompt.label}
                  onChange={(e) => updatePrompt(i, "label", e.target.value)}
                  className="text-sm font-medium bg-transparent text-indigo-400 focus:outline-none border-b border-transparent focus:border-indigo-500"
                />
                {prompts.length > 1 && (
                  <button onClick={() => removePrompt(i)} className="text-xs text-gray-600 hover:text-red-400">×</button>
                )}
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">System Prompt</label>
                <textarea
                  value={prompt.system}
                  onChange={(e) => updatePrompt(i, "system", e.target.value)}
                  rows={3}
                  className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">User Template (use <code className="text-indigo-400">{"{{input}}"}</code>)</label>
                <textarea
                  value={prompt.user}
                  onChange={(e) => updatePrompt(i, "user", e.target.value)}
                  rows={2}
                  className="w-full bg-gray-900 border border-gray-700 rounded p-2 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Models & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Models</h3>
          <div className="space-y-2">
            {AVAILABLE_MODELS.map((m) => (
              <label key={m} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={models.includes(m)}
                  onChange={(e) => setModels((prev) => e.target.checked ? [...prev, m] : prev.filter((x) => x !== m))}
                  className="rounded"
                />
                <span className="text-sm text-gray-300 font-mono text-xs">{m}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-300 mb-2">Options</h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={useJudge} onChange={(e) => setUseJudge(e.target.checked)} className="rounded" />
            <span className="text-sm text-gray-300">Use LLM-as-judge quality scoring</span>
          </label>
          <p className="text-xs text-gray-600 mt-1">Adds a Claude Haiku call per result to score quality 1-5</p>
        </div>
      </div>

      {/* Dataset */}
      <div>
        <h3 className="text-sm font-semibold text-gray-300 mb-2">Dataset (JSONL — one case per line)</h3>
        <textarea
          value={datasetText}
          onChange={(e) => setDatasetText(e.target.value)}
          rows={6}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-xs text-gray-300 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-y"
          placeholder='{"input": "your question", "expected": "expected answer"}'
        />
      </div>

      <button
        onClick={handleRun}
        disabled={loading || prompts.length === 0 || models.length === 0}
        className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Running...
          </>
        ) : "Run Evaluation"}
      </button>
    </div>
  );
}
