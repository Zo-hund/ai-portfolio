"""
tools.py — Tool schemas and implementations for the Claude orchestrator.
Each tool wraps a team agent or utility function.
"""
import json
import os
import datetime
import httpx
from team import MeetingAgent, KnowledgeAgent, EvalAgent

CREDIT_KEYWORDS = ("credit balance", "too low", "billing", "upgrade or purchase")

REPORTS_DIR = os.path.join(os.path.dirname(__file__), "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)

# ── Tool schemas (Anthropic tool_use format) ──────────────────────────────────

TOOL_SCHEMAS = [
    {
        "name": "check_service_health",
        "description": "Check whether a backend service is running and healthy.",
        "input_schema": {
            "type": "object",
            "properties": {
                "service_name": {"type": "string", "description": "Human-readable service name"},
                "port": {"type": "integer", "description": "Port number the service runs on"},
            },
            "required": ["service_name", "port"],
        },
    },
    {
        "name": "run_meeting_demo",
        "description": "Run a live demo of the Meeting Intelligence tool by analyzing sample meeting notes. Returns the structured summary.",
        "input_schema": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
    {
        "name": "run_rag_demo",
        "description": "Run a live demo of the Knowledge Assistant (RAG) tool. Sends a sample question and returns the answer with citations.",
        "input_schema": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
    {
        "name": "run_eval_demo",
        "description": "Run a live demo of the Prompt Eval Dashboard by comparing two prompts across two models. Returns evaluation metrics.",
        "input_schema": {
            "type": "object",
            "properties": {},
            "required": [],
        },
    },
    {
        "name": "write_report",
        "description": "Write the final demo report to the reports/ directory as a timestamped markdown file. Call this last.",
        "input_schema": {
            "type": "object",
            "properties": {
                "content": {"type": "string", "description": "Full markdown content of the report"},
            },
            "required": ["content"],
        },
    },
]

# ── Tool implementations ──────────────────────────────────────────────────────

def check_service_health(service_name: str, port: int) -> dict:
    try:
        r = httpx.get(f"http://localhost:{port}/health", timeout=3.0)
        healthy = r.status_code == 200
        return {"service": service_name, "port": port, "healthy": healthy, "status_code": r.status_code}
    except Exception as e:
        return {"service": service_name, "port": port, "healthy": False, "error": str(e)}


def _classify_error(e: Exception) -> str:
    """Return a clean error code or message, checking response body for credit errors."""
    msg = str(e)
    # Check exception message directly
    if any(kw in msg.lower() for kw in CREDIT_KEYWORDS):
        return "API_CREDITS_EXHAUSTED"
    # Check httpx response body for backend-proxied credit errors
    if isinstance(e, httpx.HTTPStatusError):
        try:
            body = e.response.text
            if any(kw in body.lower() for kw in CREDIT_KEYWORDS):
                return "API_CREDITS_EXHAUSTED"
        except Exception:
            pass
    return msg


def run_meeting_demo() -> dict:
    try:
        agent = MeetingAgent()
        result = agent.run()
        return {"success": True, "result": result}
    except Exception as e:
        return {"success": False, "error": _classify_error(e)}


def run_rag_demo() -> dict:
    try:
        agent = KnowledgeAgent()
        result = agent.run()
        return {"success": True, "result": result}
    except Exception as e:
        return {"success": False, "error": _classify_error(e)}


def run_eval_demo() -> dict:
    try:
        agent = EvalAgent()
        result = agent.run()
        return {"success": True, "result": result}
    except Exception as e:
        return {"success": False, "error": _classify_error(e)}


def write_report(content: str) -> dict:
    ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"demo_report_{ts}.md"
    path = os.path.join(REPORTS_DIR, filename)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    return {"success": True, "path": path, "filename": filename}


# ── Dispatcher ────────────────────────────────────────────────────────────────

def dispatch(tool_name: str, tool_input: dict) -> str:
    """Execute a tool by name and return JSON string result."""
    if tool_name == "check_service_health":
        result = check_service_health(**tool_input)
    elif tool_name == "run_meeting_demo":
        result = run_meeting_demo()
    elif tool_name == "run_rag_demo":
        result = run_rag_demo()
    elif tool_name == "run_eval_demo":
        result = run_eval_demo()
    elif tool_name == "write_report":
        result = write_report(**tool_input)
    else:
        result = {"error": f"Unknown tool: {tool_name}"}

    return json.dumps(result, ensure_ascii=False, default=str)
