"""
team.py — Specialized sub-agents that call each service's API directly.
Each agent encapsulates one service's demo interaction.
"""
import httpx
import time


MEETING_NOTES = """Q1 Planning Meeting — March 17, 2026
Attendees: Alex Chen (PM), Sam Rivera (Engineering), Jordan Park (Design), Taylor Woods (Marketing)

Discussion:
- Reviewed Q1 OKRs. We're at 65% on user acquisition target.
- Decided to launch Feature X (AI recommendations) by April 1st.
- Marketing campaign kicks off March 25 to align with feature launch.

Decisions Made:
1. Feature X launch date locked: April 1st — no exceptions.
2. Beta users will get early access starting March 28.
3. We are cutting the mobile app feature from Q1 scope — pushed to Q2.

Action Items:
- Sam: Complete backend API for Feature X by March 25 [HIGH PRIORITY]
- Jordan: Finalize UI mockups and hand off to Sam by March 20 [HIGH PRIORITY]
- Alex: Send stakeholder update email by EOD today [MEDIUM]
- Taylor: Prepare launch announcement copy by March 22 [MEDIUM]

Parking Lot:
- Mobile app timeline (Q2 planning session)
- Pricing strategy for premium tier
- International expansion — no owner yet

Next Steps:
- Daily standups starting March 18
- Design review March 21
- Final go/no-go call March 30
"""

RAG_QUESTION = "What decisions were made and what are the high priority action items?"

EVAL_DATASET = [
    {
        "input": "Summarize the benefits of RAG systems in one sentence.",
        "expected": "RAG systems improve LLM accuracy by grounding responses in retrieved external knowledge."
    },
    {
        "input": "What is prompt engineering?",
        "expected": "Prompt engineering is the practice of crafting inputs to guide LLM behavior toward desired outputs."
    }
]

class MeetingAgent:
    """Calls Meeting Intelligence backend to analyze sample notes."""

    def __init__(self, base_url: str = "http://localhost:8012"):
        self.base_url = base_url

    def run(self, notes: str = MEETING_NOTES) -> dict:
        """POST /analyze and return structured MeetingSummary dict."""
        with httpx.Client(timeout=60.0) as client:
            r = client.post(f"{self.base_url}/analyze", json={"notes": notes})
            r.raise_for_status()
            return r.json()


class KnowledgeAgent:
    """Calls Knowledge Assistant backend with a sample question."""

    def __init__(self, base_url: str = "http://localhost:8011"):
        self.base_url = base_url

    def _get_document_count(self) -> int:
        try:
            with httpx.Client(timeout=5.0) as client:
                r = client.get(f"{self.base_url}/documents")
                r.raise_for_status()
                return len(r.json().get("documents", []))
        except Exception:
            return 0

    def run(self, question: str = RAG_QUESTION) -> dict:
        """Check doc count, then POST /query and return answer + citations."""
        doc_count = self._get_document_count()
        with httpx.Client(timeout=60.0) as client:
            r = client.post(f"{self.base_url}/query", json={"question": question})
            r.raise_for_status()
            result = r.json()
            result["doc_count"] = doc_count
            result["question"] = question
            return result


class EvalAgent:
    """Runs a prompt comparison eval on the Eval Dashboard backend."""

    def __init__(self, base_url: str = "http://localhost:8003"):
        self.base_url = base_url

    def run(self) -> dict:
        """POST /eval/run, poll until done, return results."""
        payload = {
            "prompts": [
                {
                    "label": "Prompt A",
                    "system": "You are a concise technical writer.",
                    "user": "{{input}}",
                },
                {
                    "label": "Prompt B",
                    "system": "Answer the following question clearly and accurately in 1-2 sentences.",
                    "user": "{{input}}",
                },
            ],
            "models": ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
            "dataset": EVAL_DATASET,
        }
        with httpx.Client(timeout=30.0) as client:
            r = client.post(f"{self.base_url}/eval/run", json=payload)
            r.raise_for_status()
            run_id = r.json()["run_id"]

        # Poll for completion
        deadline = time.time() + 120
        with httpx.Client(timeout=30.0) as client:
            while time.time() < deadline:
                r = client.get(f"{self.base_url}/eval/run/{run_id}")
                r.raise_for_status()
                data = r.json()
                if data.get("status") in ("completed", "failed"):
                    return data
                time.sleep(3)

        return {"status": "timeout", "run_id": run_id}
