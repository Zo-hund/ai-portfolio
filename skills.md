# Skills Tracking — AI Engineering Portfolio
> Last Updated: 2026-03-17 | Status: Active Learning

## Legend
- [x] Completed with proof
- [-] In progress
- [ ] Planned

---

## Core AI/ML Skills

### RAG & Retrieval
- [x] Vector embeddings (sentence-transformers) — *Proof: 1-knowledge-assistant/backend/embeddings.py*
- [x] ChromaDB local vector store — *Proof: 1-knowledge-assistant/backend/vector_store.py*
- [x] PDF chunking strategies (overlapping windows) — *Proof: 1-knowledge-assistant/backend/rag_engine.py*
- [x] Semantic search with relevance scoring — *Proof: rag_engine.py query pipeline*
- [x] Source citation extraction — *Proof: [SOURCE_N] pattern in rag_engine.py*
- [ ] Reranking with cross-encoders — *Resource: https://www.sbert.net/examples/applications/cross-encoder/*
- [ ] Hybrid search (BM25 + dense)
- [ ] Multi-modal RAG (images + text)

### LLM Integration
- [x] Anthropic SDK (Python) — *Proof: all backend projects*
- [x] Prompt engineering (system prompts, few-shot) — *Proof: meeting_agent.py, rag_engine.py*
- [x] Structured output with Pydantic validation — *Proof: 2-meeting-intelligence/backend/schemas.py*
- [x] Multi-turn conversation patterns — *Proof: meeting_agent.py two-turn extraction*
- [x] Token counting and cost estimation — *Proof: 3-prompt-eval-dashboard/backend/metrics.py*
- [-] Streaming responses (SSE) — *In progress: knowledge assistant frontend*
- [ ] Tool use / function calling
- [ ] Multi-agent orchestration with memory

### Evaluation & Observability
- [x] Prompt A/B testing framework — *Proof: 3-prompt-eval-dashboard*
- [x] Latency and cost metrics — *Proof: eval_runner.py, metrics.py*
- [x] LLM-as-judge evaluation — *Proof: eval_runner.py quality scoring*
- [-] Semantic similarity scoring — *In progress: sentence-transformers cosine sim*
- [ ] Tracing and spans (LangSmith or equivalent)
- [ ] Drift detection

---

## Infrastructure & APIs

### Backend
- [x] FastAPI with async endpoints — *Proof: all AI project backends*
- [x] Pydantic v2 data models — *Proof: schemas.py*
- [x] REST API design patterns — *Proof: all backends*
- [x] Python virtual environments — *Proof: each project has own .venv*
- [-] Server-Sent Events (SSE) — *In progress: eval dashboard run progress*
- [ ] Background task queues
- [ ] Docker containerization

### Frontend
- [x] React + TypeScript — *Proof: mega-trader-sim, all portfolio frontends*
- [x] Vite + Tailwind CSS — *Proof: all frontend projects*
- [x] Custom React hooks — *Proof: useRAGChat.ts, useMeetingAnalysis.ts, useEvalRunner.ts*
- [x] File upload with drag-and-drop — *Proof: 1-knowledge-assistant/frontend PDFUploader.tsx*
- [-] Next.js App Router — *In progress: 4-portfolio-website*
- [ ] React Server Components

### Workflow Automation
- [x] n8n workflow design — *Proof: 5-workflows/n8n/ JSON exports*
- [x] Webhook integration — *Proof: rag-ingestion-workflow.json*
- [x] CLI automation scripts — *Proof: 5-workflows/scripts/*
- [ ] Custom n8n nodes

---

## MCP & Agent Development
- [x] MCP server in Python — *Proof: VR-MCP/unity-mcp-server.py*
- [x] MCP server in TypeScript — *Proof: n8n-workflow-builder*
- [x] Tool definition and routing — *Proof: both MCP projects*
- [ ] Claude agent with iterative tool use loops
- [ ] Multi-tool agent with persistent memory

---

## Learning Log

| Date | Topic | Resource | Notes |
|------|-------|----------|-------|
| 2026-03-17 | RAG architecture | Built 1-knowledge-assistant | End-to-end PDF → Q&A with citations |
| 2026-03-17 | Structured LLM output | Built 2-meeting-intelligence | Pydantic schema + two-turn extraction |
| 2026-03-17 | Prompt evaluation | Built 3-prompt-eval-dashboard | Cost/latency/quality metrics |

---

## Proof of Completion Checklist

- [x] Meeting Intelligence Agent running with demo data
- [x] AI Knowledge Assistant running with PDF upload
- [x] Prompt Eval Dashboard running with side-by-side comparison
- [-] Portfolio website live at localhost:3000
- [ ] n8n workflows imported and tested
- [ ] All GitHub repos public with READMEs
- [ ] Each project has a recorded 2-min demo
- [ ] Case studies written in portfolio site

---

## Target Role Alignment

| Skill Area | Evidence | Target Role |
|---|---|---|
| RAG / retrieval | Knowledge Assistant | Applied AI Engineer |
| Structured outputs | Meeting Intelligence | AI Product Engineer |
| Evaluation frameworks | Eval Dashboard | Senior AI Engineer |
| Workflow automation | n8n workflows + scripts | AI Implementation Engineer |
| MCP servers | VR-MCP, n8n-builder | Solutions Engineer (AI) |
| Full-stack AI apps | All 4 projects | Technical PM (AI) |
