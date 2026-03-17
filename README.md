# AI Portfolio Suite

Production-ready AI tools demonstrating applied AI engineering — RAG, structured output, and prompt evaluation — built with FastAPI, React, and the Anthropic API.

**Built by:** Zohund · Applied AI Engineer · Louisville, KY

## Projects

| # | Project | Description | Stack | Ports |
|---|---------|-------------|-------|-------|
| 1 | [Knowledge Assistant](./1-knowledge-assistant) | RAG document Q&A with source citations | FastAPI · ChromaDB · React | 8001 / 5173 |
| 2 | [Meeting Intelligence](./2-meeting-intelligence) | Meeting notes → structured action items | FastAPI · Anthropic · React | 8002 / 5174 |
| 3 | [Prompt Eval Dashboard](./3-prompt-eval-dashboard) | Compare prompts/models on cost, quality, latency | FastAPI · Recharts · React | 8003 / 5175 |
| 4 | [Portfolio Website](./4-portfolio-website) | Next.js showcase site linking all projects | Next.js 15 | 3000 |
| 5 | [Workflows](./5-workflows) | n8n automation + CLI scripts | n8n · Python | 5678 |

## Quick Start

```bash
# Clone and set up API key
git clone https://github.com/Zo-hund/ai-portfolio.git
cd ai-portfolio

# Each backend needs a .env with ANTHROPIC_API_KEY
echo "ANTHROPIC_API_KEY=your_key_here" > 1-knowledge-assistant/backend/.env
echo "ANTHROPIC_API_KEY=your_key_here" > 2-meeting-intelligence/backend/.env
echo "ANTHROPIC_API_KEY=your_key_here" > 3-prompt-eval-dashboard/backend/.env

# Start backends (separate terminals)
cd 1-knowledge-assistant/backend && python -m venv .venv && source .venv/Scripts/activate && pip install -r requirements.txt && uvicorn main:app --reload --port 8001
cd 2-meeting-intelligence/backend && python -m venv .venv && source .venv/Scripts/activate && pip install -r requirements.txt && uvicorn main:app --reload --port 8002
cd 3-prompt-eval-dashboard/backend && python -m venv .venv && source .venv/Scripts/activate && pip install -r requirements.txt && uvicorn main:app --reload --port 8003

# Start frontends (separate terminals)
cd 1-knowledge-assistant/frontend && npm install && npm run dev
cd 2-meeting-intelligence/frontend && npm install && npm run dev
cd 3-prompt-eval-dashboard/frontend && npm install && npm run dev
```

## Agent System

The `agent/` directory contains an orchestrator that runs live demos against all three services and writes a markdown report.

```bash
# Run full demo (launches services, runs demos, saves + pushes report)
python agent/run.py

# Options
python agent/run.py --no-launch   # services already running
python agent/run.py --no-wait     # skip health check
python agent/run.py --no-push     # skip git push of report
```

Reports are saved to `agent/reports/` and auto-pushed to GitHub after each run.

## GitHub Actions

Every push triggers the prompt eval suite:

```
.github/workflows/eval.yml
  → pip install requirements
  → python scripts/ci_eval.py
  → upload eval-results/*.json (30-day artifact)
```

- **No API key:** runs in simulate mode (zero cost, deterministic)
- **With API key:** runs live evals against real models

To enable live evals: add `ANTHROPIC_API_KEY` as a repository secret in **Settings → Secrets and variables → Actions**.

## Repository Structure

```
ai-portfolio/
├── 1-knowledge-assistant/     # RAG Q&A
│   ├── backend/               # FastAPI + ChromaDB
│   └── frontend/              # Vite + React
├── 2-meeting-intelligence/    # Meeting notes → structured output
│   ├── backend/               # FastAPI + two-turn prompt chain
│   └── frontend/              # Vite + React
├── 3-prompt-eval-dashboard/   # Prompt/model comparison
│   ├── backend/               # FastAPI + eval_runner + simulator
│   └── frontend/              # Vite + React + Recharts
├── 4-portfolio-website/       # Next.js showcase
├── 5-workflows/               # n8n + CLI scripts
├── agent/                     # Orchestrator + demo runner
│   ├── run.py                 # Entry point
│   ├── orchestrator.py        # Claude agent loop
│   ├── demo_runner.py         # Service launcher
│   └── reports/               # Auto-generated demo reports
├── scripts/
│   └── ci_eval.py             # Standalone CI eval runner
└── .github/workflows/
    └── eval.yml               # GitHub Actions eval workflow
```
