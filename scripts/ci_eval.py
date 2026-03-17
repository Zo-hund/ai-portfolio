#!/usr/bin/env python3
"""
ci_eval.py — Standalone eval runner for CI (no server needed).

Runs 2 prompts × 2 models × 3 test cases = 12 results expected.
Exits with code 1 if result count < expected (catches silent failures).
"""
import os
import sys
import json
import datetime

# Add the eval backend to path
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO_ROOT, "3-prompt-eval-dashboard", "backend"))

import anthropic
from eval_runner import EvalCase, create_run, execute_run, get_run

SIMULATE = not bool(os.getenv("ANTHROPIC_API_KEY"))

if SIMULATE:
    print("=" * 60)
    print("  SIMULATE MODE (no ANTHROPIC_API_KEY found)")
    print("  Results are deterministic mock responses.")
    print("=" * 60)
else:
    print("=" * 60)
    print("  LIVE MODE (ANTHROPIC_API_KEY detected)")
    print("=" * 60)

# --- Test dataset ---
dataset = [
    EvalCase(
        input="What is RAG in AI systems?",
        expected="Retrieval-Augmented Generation combines a retrieval step with generation, fetching relevant documents from a knowledge base before producing an answer.",
    ),
    EvalCase(
        input="What is prompt engineering?",
        expected="Designing prompts to guide LLM behavior toward desired outputs, including techniques like few-shot examples, chain-of-thought, and system instructions.",
    ),
    EvalCase(
        input="How does semantic similarity work?",
        expected="Cosine similarity on vector embeddings — text is encoded into high-dimensional vectors and similarity is the cosine of the angle between them.",
    ),
]

# --- Prompts ---
prompts = [
    {
        "label": "Prompt A — Concise",
        "system": "You are a helpful AI assistant. Be concise and precise.",
        "user": "{{input}}",
    },
    {
        "label": "Prompt B — Explanatory",
        "system": "You are a helpful AI assistant. Explain concepts clearly with examples.",
        "user": "{{input}}",
    },
]

# --- Models ---
models = ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"]

EXPECTED_COUNT = len(prompts) * len(models) * len(dataset)  # 12

# --- Run ---
run_id = "ci_eval_" + datetime.datetime.utcnow().strftime("%Y%m%dT%H%M%S")
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", "dummy"))

create_run(run_id)
execute_run(
    client=client,
    run_id=run_id,
    prompts=prompts,
    models=models,
    dataset=dataset,
    use_judge=False,
    simulate=SIMULATE,
)

run = get_run(run_id)
results = run.results

# --- Print summary table ---
print(f"\n{'Prompt':<28} {'Model':<30} {'Input':<35} {'Sim':>6} {'ms':>7}")
print("-" * 112)
for r in results:
    print(
        f"{r.prompt_label:<28} {r.model:<30} {r.input[:33]:<35} {r.similarity:>6.3f} {r.latency_ms:>7.0f}"
    )

print(f"\nTotal results: {len(results)} / {EXPECTED_COUNT} expected")

# --- Save to file ---
out_dir = os.path.join(REPO_ROOT, "eval-results")
os.makedirs(out_dir, exist_ok=True)

sha = os.getenv("GITHUB_SHA", "local")[:8]
ts = datetime.datetime.utcnow().strftime("%Y%m%dT%H%M%S")
out_path = os.path.join(out_dir, f"eval_{sha}_{ts}.json")

payload = {
    "run_id": run_id,
    "simulate": SIMULATE,
    "sha": sha,
    "timestamp": ts,
    "expected": EXPECTED_COUNT,
    "actual": len(results),
    "results": [r.model_dump() for r in results],
}
with open(out_path, "w") as f:
    json.dump(payload, f, indent=2)

print(f"\nResults saved to: {out_path}")

# --- Exit code ---
if len(results) < EXPECTED_COUNT:
    print(f"\nFAIL: got {len(results)} results, expected {EXPECTED_COUNT}")
    sys.exit(1)

print("\nPASS")
