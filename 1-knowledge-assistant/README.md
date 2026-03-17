# Knowledge Assistant

A Retrieval-Augmented Generation (RAG) document Q&A system that answers questions from uploaded PDFs with cited sources.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11 · FastAPI · ChromaDB · Anthropic SDK |
| Frontend | Vite · React · TypeScript · Tailwind CSS |
| AI Model | claude-sonnet-4-6 |
| Vector Store | ChromaDB (local persistent) |
| Embeddings | Sentence-transformers (all-MiniLM-L6-v2) |

## Architecture

```
User Question
     │
     ▼
┌─────────────┐     embed query     ┌──────────────┐
│  FastAPI    │ ──────────────────► │   ChromaDB   │
│  /ask       │ ◄── top-k chunks ── │  Vector Store│
└─────────────┘                     └──────────────┘
     │
     │  system prompt + retrieved chunks + question
     ▼
┌─────────────────────┐
│  Claude sonnet-4-6  │
│  (Anthropic API)    │
└─────────────────────┘
     │
     ▼
Answer + source citations
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/upload` | Upload and index a PDF |
| `POST` | `/ask` | Ask a question, get answer + sources |
| `GET`  | `/docs-list` | List indexed documents |
| `GET`  | `/health` | Health check |

### Example: Ask a question
```bash
curl -X POST http://localhost:8001/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the main argument in chapter 2?"}'
```

Response:
```json
{
  "answer": "Chapter 2 argues that...",
  "sources": [{"doc": "report.pdf", "page": 4, "chunk": "...relevant excerpt..."}]
}
```

## How to Run

```bash
# 1. Set up environment
cd 1-knowledge-assistant/backend
python -m venv .venv
source .venv/Scripts/activate  # Windows
pip install -r requirements.txt

# 2. Add API key
echo "ANTHROPIC_API_KEY=your_key_here" > .env

# 3. Start backend (port 8001)
uvicorn main:app --reload --port 8001

# 4. Start frontend (new terminal)
cd ../frontend
npm install
npm run dev  # http://localhost:5173
```

## Simulate Mode

Run without an API key to get deterministic mock responses (no cost):

```bash
SIMULATE=true uvicorn main:app --reload --port 8001
```

Simulate mode returns realistic placeholder answers and skips ChromaDB embedding calls.

## Sample Q&A

**Question:** What is the refund policy?
**Answer:** According to page 3 of `policy.pdf`, refunds are accepted within 30 days of purchase with original receipt. [Source: policy.pdf, p.3]

**Question:** Summarize the executive summary.
**Answer:** The executive summary (pp. 1–2 of `report.pdf`) identifies three strategic priorities: cost reduction, market expansion, and digital transformation...
