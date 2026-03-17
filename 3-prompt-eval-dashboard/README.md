# Prompt Eval Dashboard

Compare prompts and models side-by-side on cost, quality, latency, and semantic similarity. Supports live API calls and simulate mode for zero-cost CI runs.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11 · FastAPI · Anthropic SDK |
| Frontend | Vite · React · TypeScript · Tailwind CSS · Recharts |
| AI Models | claude-sonnet-4-6 · claude-haiku-4-5-20251001 |
| Metrics | Cosine similarity · Token cost estimation · LLM-as-judge |

## Architecture

```
Eval Config (prompts, models, dataset)
         │
         ▼
┌─────────────────────────────────┐
│  eval_runner.py                 │
│  for each prompt × model × case │
│    → run_single()               │
│    → semantic_similarity()      │
│    → estimate_cost()            │
│    → [optional] score_quality() │
└────────────────┬────────────────┘
                 │ List[PromptResult]
                 ▼
┌─────────────────────────────────┐
│  FastAPI /run /runs/:id /runs   │
└────────────────┬────────────────┘
                 │ JSON
                 ▼
┌─────────────────────────────────┐
│  React Dashboard                │
│  Bar charts · Table · Export    │
└─────────────────────────────────┘
```

## Eval Metrics

| Metric | Method | Notes |
|--------|--------|-------|
| **Similarity** | Cosine on TF-IDF vectors | 0.0–1.0 vs expected answer |
| **Latency** | Wall-clock ms | Per API call |
| **Cost** | Token-based pricing table | Input + output tokens |
| **Quality Score** | LLM-as-judge (Haiku, 1–5) | Optional, uses extra API call |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/run` | Start an eval run (async) |
| `GET`  | `/runs/{run_id}` | Get results for a run |
| `GET`  | `/runs` | List all runs |
| `GET`  | `/health` | Health check |

### Example: Start a run
```bash
curl -X POST http://localhost:8003/run \
  -H "Content-Type: application/json" \
  -d '{
    "prompts": [
      {"label": "Concise", "system": "Be brief.", "user": "{{input}}"},
      {"label": "Detailed", "system": "Explain thoroughly.", "user": "{{input}}"}
    ],
    "models": ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
    "dataset": [
      {"input": "What is RAG?", "expected": "Retrieval-Augmented Generation..."}
    ],
    "simulate": false
  }'
```

## How to Run

```bash
# 1. Set up environment
cd 3-prompt-eval-dashboard/backend
python -m venv .venv
source .venv/Scripts/activate  # Windows
pip install -r requirements.txt

# 2. Add API key
echo "ANTHROPIC_API_KEY=your_key_here" > .env

# 3. Start backend (port 8003)
uvicorn main:app --reload --port 8003

# 4. Start frontend (new terminal)
cd ../frontend
npm install
npm run dev  # http://localhost:5175
```

## Simulate Mode

Pass `"simulate": true` in the request body, or run the CI script:

```bash
python scripts/ci_eval.py  # auto-simulates if no API key
```

Simulate mode uses `simulator.py` to return deterministic mock results with realistic latency/cost values — no API key needed.

## GitHub Actions Integration

Every push triggers `.github/workflows/eval.yml`:
- Runs `scripts/ci_eval.py` (simulate mode if no secret set)
- Uploads `eval-results/*.json` as a 30-day artifact
- Fails the build if result count < expected (catches silent failures)

To enable live API evals in CI: add `ANTHROPIC_API_KEY` as a repository secret in **Settings → Secrets and variables → Actions**.

## Sample Dataset

```python
dataset = [
    EvalCase(
        input="What is RAG in AI systems?",
        expected="Retrieval-Augmented Generation combines retrieval with generation..."
    ),
    EvalCase(
        input="What is prompt engineering?",
        expected="Designing prompts to guide LLM behavior..."
    ),
    EvalCase(
        input="How does semantic similarity work?",
        expected="Cosine similarity on vector embeddings..."
    ),
]
```

**Typical results** (simulate mode):

| Prompt | Model | Similarity | Latency | Cost |
|--------|-------|-----------|---------|------|
| Concise | sonnet-4-6 | 0.82 | 312ms | $0.0003 |
| Concise | haiku-4-5 | 0.78 | 198ms | $0.00004 |
| Explanatory | sonnet-4-6 | 0.85 | 445ms | $0.0006 |
| Explanatory | haiku-4-5 | 0.80 | 224ms | $0.00008 |
