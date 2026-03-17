import { useState, useCallback, useRef } from "react";
import { startRun, getRun, EvalRun, PromptConfig, EvalCase } from "@/lib/api";

export function useEvalRunner() {
  const [run, setRun] = useState<EvalRun | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const execute = useCallback(async (
    prompts: PromptConfig[],
    models: string[],
    dataset: EvalCase[],
    useJudge: boolean
  ) => {
    setLoading(true);
    setError(null);
    setRun(null);
    try {
      const { run_id } = await startRun(prompts, models, dataset, useJudge);
      // Poll until completed
      pollRef.current = setInterval(async () => {
        const result = await getRun(run_id);
        setRun(result);
        if (result.status === "completed" || result.status === "error") {
          if (pollRef.current) clearInterval(pollRef.current);
          setLoading(false);
        }
      }, 1500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to run evaluation");
      setLoading(false);
    }
  }, []);

  return { run, loading, error, execute };
}
