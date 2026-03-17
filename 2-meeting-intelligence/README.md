# Meeting Intelligence

Transforms raw meeting notes into structured outputs: action items, decisions, summaries, and follow-up owners — using a two-turn Claude prompt chain.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11 · FastAPI · Anthropic SDK |
| Frontend | Vite · React · TypeScript · Tailwind CSS |
| AI Model | claude-sonnet-4-6 |
| Pattern | Two-turn prompt chain (extract → structure) |

## Architecture

```
Raw Meeting Notes (text)
         │
         ▼
┌────────────────────────┐
│  Turn 1 — Extraction   │
│  "Extract all action   │
│   items and decisions" │
└────────────┬───────────┘
             │ raw extractions
             ▼
┌────────────────────────┐
│  Turn 2 — Structure    │
│  "Format as JSON with  │
│   owners, due dates,   │
│   priority levels"     │
└────────────┬───────────┘
             │
             ▼
     Structured Output
  {actions, decisions, summary}
```

The two-turn chain improves accuracy: the first turn focuses Claude on extraction without format constraints; the second turn focuses on clean JSON structuring.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/process` | Process meeting notes → structured output |
| `POST` | `/export` | Export results as markdown or JSON |
| `GET`  | `/health` | Health check |

### Example: Process notes
```bash
curl -X POST http://localhost:8002/process \
  -H "Content-Type: application/json" \
  -d '{"notes": "Discussed Q2 roadmap. John will update the spec by Friday. We decided to drop the v2 API. Sarah owns the customer comms."}'
```

Response:
```json
{
  "summary": "Q2 roadmap review meeting.",
  "decisions": ["Drop v2 API"],
  "action_items": [
    {"task": "Update spec", "owner": "John", "due": "Friday", "priority": "high"},
    {"task": "Customer comms", "owner": "Sarah", "due": null, "priority": "medium"}
  ]
}
```

## How to Run

```bash
# 1. Set up environment
cd 2-meeting-intelligence/backend
python -m venv .venv
source .venv/Scripts/activate  # Windows
pip install -r requirements.txt

# 2. Add API key
echo "ANTHROPIC_API_KEY=your_key_here" > .env

# 3. Start backend (port 8002)
uvicorn main:app --reload --port 8002

# 4. Start frontend (new terminal)
cd ../frontend
npm install
npm run dev  # http://localhost:5174
```

## Simulate Mode

```bash
SIMULATE=true uvicorn main:app --reload --port 8002
```

Returns a realistic mock structured output without calling the API.

## Sample Notes & Output

**Input notes:**
```
Sprint planning 2026-03-17. Team: Alice, Bob, Carlos.
Decided to prioritize auth refactor over new dashboard.
Alice will write technical spec by EOW.
Bob owns QA test plan, due next Monday.
Carlos to unblock devops ticket #442.
No blockers raised. Next sync Thursday.
```

**Output:**
```json
{
  "summary": "Sprint planning session prioritizing auth refactor. Three action items assigned.",
  "decisions": ["Prioritize auth refactor over new dashboard feature"],
  "action_items": [
    {"task": "Write technical spec", "owner": "Alice", "due": "EOW", "priority": "high"},
    {"task": "QA test plan", "owner": "Bob", "due": "Monday", "priority": "high"},
    {"task": "Unblock devops ticket #442", "owner": "Carlos", "due": null, "priority": "medium"}
  ],
  "next_meeting": "Thursday"
}
```
