# Workflows & CLI Scripts

Automation layer connecting all three AI tools.

## n8n Workflows

Import any `.json` file from the `n8n/` directory into your n8n instance.

**Start n8n:**
```bash
npx n8n
# → Open http://localhost:5678
# → Workflows > Import from File
```

| Workflow | Trigger | What it does |
|---|---|---|
| `rag-ingestion-workflow.json` | Webhook POST /ingest | Sends a PDF to the Knowledge Assistant backend |
| `meeting-summary-workflow.json` | Daily 6pm or manual | Reads .txt files and generates .md summaries |
| `portfolio-notify-workflow.json` | Webhook POST /deploy-notify | Posts a Discord/Slack message on deploy |

## CLI Scripts

All scripts connect to the local AI backends. Set `ANTHROPIC_API_KEY` or ensure backends are running.

### Ingest Documents
```bash
cd scripts
pip install httpx
python ingest_docs.py --file path/to/document.pdf
python ingest_docs.py --dir ./my-docs
```

### Analyze Meeting Notes
```bash
python export_meeting.py --input notes.txt --output summary.md
python export_meeting.py --input notes.txt  # prints to stdout
cat notes.txt | python export_meeting.py --stdin
```

### Run Prompt Evaluations
```bash
python batch_eval.py --dataset ./evals/qa.jsonl
python batch_eval.py --dataset qa.jsonl --prompt-a prompt_v1.txt --prompt-b prompt_v2.txt
python batch_eval.py --dataset qa.jsonl --models claude-sonnet-4-6 claude-haiku-4-5-20251001 --judge
```

**Prompt file format (separate system and user with `---`):**
```
You are a helpful assistant. Be concise.
---
Answer this: {{input}}
```

## Sample Eval Dataset

Create `scripts/evals/sample.jsonl`:
```jsonl
{"input": "What is RAG?", "expected": "Retrieval-Augmented Generation"}
{"input": "What does API stand for?", "expected": "Application Programming Interface"}
{"input": "Name one vector database.", "expected": "ChromaDB"}
```
