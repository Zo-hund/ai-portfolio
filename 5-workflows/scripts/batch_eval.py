#!/usr/bin/env python3
"""CLI: Run prompt evaluations headlessly and save results.

Usage:
    python batch_eval.py --dataset ./evals/qa.jsonl --prompt-a "prompt_a.txt" --prompt-b "prompt_b.txt"
    python batch_eval.py --dataset ./evals/qa.jsonl --models claude-sonnet-4-6 claude-haiku-4-5-20251001
"""
import argparse
import sys
import os
import json
import time
from pathlib import Path
import httpx

BASE_URL = os.getenv("EVAL_BACKEND_URL", "http://localhost:8003")
RESULTS_DIR = Path("./results")


def load_dataset(path: Path) -> list:
    cases = []
    with open(path) as f:
        for line in f:
            line = line.strip()
            if line:
                cases.append(json.loads(line))
    return cases


def start_run(prompts: list, models: list, dataset: list, use_judge: bool) -> str:
    response = httpx.post(
        f"{BASE_URL}/eval/run",
        json={"prompts": prompts, "models": models, "dataset": dataset, "use_judge": use_judge},
        timeout=10.0
    )
    response.raise_for_status()
    return response.json()["run_id"]


def poll_run(run_id: str, timeout: int = 300) -> dict:
    start = time.time()
    while time.time() - start < timeout:
        response = httpx.get(f"{BASE_URL}/eval/run/{run_id}", timeout=10.0)
        result = response.json()
        if result["status"] == "completed":
            return result
        if result["status"] == "error":
            raise RuntimeError(result.get("error", "Run failed"))
        print(".", end="", flush=True)
        time.sleep(2)
    raise TimeoutError(f"Run {run_id} timed out after {timeout}s")


def main():
    parser = argparse.ArgumentParser(description="Headless prompt evaluation runner")
    parser.add_argument("--dataset", type=Path, required=True, help="JSONL eval dataset")
    parser.add_argument("--prompt-a", type=Path, help="Prompt A text file (system\\nuser format)")
    parser.add_argument("--prompt-b", type=Path, help="Prompt B text file")
    parser.add_argument("--models", nargs="+", default=["claude-sonnet-4-6"], help="Models to test")
    parser.add_argument("--judge", action="store_true", help="Use LLM-as-judge quality scoring")
    parser.add_argument("--output", type=Path, help="Output JSON file (default: auto-named in ./results/)")
    args = parser.parse_args()

    if not args.dataset.exists():
        print(f"Error: Dataset not found: {args.dataset}", file=sys.stderr)
        sys.exit(1)

    dataset = load_dataset(args.dataset)
    print(f"Dataset: {len(dataset)} cases from {args.dataset.name}")

    # Build prompts
    prompts = []
    for label, path in [("Prompt A", args.prompt_a), ("Prompt B", args.prompt_b)]:
        if path and path.exists():
            text = path.read_text().strip()
            parts = text.split("\n---\n", 1)
            system = parts[0] if len(parts) > 1 else "You are a helpful assistant."
            user = parts[1] if len(parts) > 1 else parts[0] + "\n\n{{input}}"
            prompts.append({"label": label, "system": system, "user": user})

    if not prompts:
        # Default single prompt
        prompts = [{"label": "Default", "system": "You are a helpful assistant.", "user": "{{input}}"}]

    print(f"Prompts: {[p['label'] for p in prompts]}")
    print(f"Models: {args.models}")
    print(f"Running evaluation", end="", flush=True)

    try:
        run_id = start_run(prompts, args.models, dataset, args.judge)
        result = poll_run(run_id)
    except Exception as e:
        print(f"\nError: {e}", file=sys.stderr)
        print(f"Start backend with: cd 3-prompt-eval-dashboard/backend && uvicorn main:app --port 8003", file=sys.stderr)
        sys.exit(1)

    print(f"\n\nCompleted: {len(result['results'])} results\n")

    # Summary stats
    for prompt_label in {r["prompt_label"] for r in result["results"]}:
        rs = [r for r in result["results"] if r["prompt_label"] == prompt_label]
        avg_latency = sum(r["latency_ms"] for r in rs) / len(rs)
        avg_cost = sum(r["cost_usd"] for r in rs) / len(rs)
        avg_sim = sum(r["similarity"] for r in rs) / len(rs)
        print(f"  {prompt_label}: latency={avg_latency:.0f}ms cost=${avg_cost:.5f} similarity={avg_sim:.2f}")

    # Save results
    RESULTS_DIR.mkdir(exist_ok=True)
    output = args.output or RESULTS_DIR / f"run-{run_id}-{int(time.time())}.json"
    output.write_text(json.dumps(result, indent=2))
    print(f"\nResults saved to {output}")


if __name__ == "__main__":
    main()
