const BASE_URL = "http://localhost:8003";

export interface EvalCase {
  input: string;
  expected?: string;
}

export interface PromptConfig {
  label: string;
  system: string;
  user: string;
}

export interface PromptResult {
  prompt_label: string;
  model: string;
  input: string;
  expected?: string;
  output: string;
  latency_ms: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  similarity: number;
  quality_score?: number;
}

export interface EvalRun {
  run_id: string;
  status: "pending" | "running" | "completed" | "error";
  results: PromptResult[];
  error?: string;
}

export async function startRun(
  prompts: PromptConfig[],
  models: string[],
  dataset: EvalCase[],
  useJudge: boolean
): Promise<{ run_id: string }> {
  const res = await fetch(`${BASE_URL}/eval/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompts, models, dataset, use_judge: useJudge }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to start run");
  }
  return res.json();
}

export async function getRun(runId: string): Promise<EvalRun> {
  const res = await fetch(`${BASE_URL}/eval/run/${runId}`);
  if (!res.ok) throw new Error("Run not found");
  return res.json();
}

export async function getRuns(): Promise<{ runs: Array<{ run_id: string; status: string; result_count: number }> }> {
  const res = await fetch(`${BASE_URL}/eval/runs`);
  return res.json();
}
