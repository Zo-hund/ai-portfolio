"""
simulator.py — Rate-limit-safe demo responses for the Prompt Eval Dashboard.
Returns realistic PromptResult objects without calling the Anthropic API.
"""
import random
import time

SAMPLE_INPUTS = {
    "Customer Support": {
        "prompts": [
            {
                "label": "Prompt A — Empathetic",
                "system": "You are a warm, empathetic customer support agent. Acknowledge frustration, apologize sincerely, and provide clear steps to resolve the issue. Keep responses under 100 words.",
                "user": "{{input}}",
            },
            {
                "label": "Prompt B — Direct",
                "system": "You are an efficient customer support agent. Provide concise, actionable solutions. No filler phrases. Under 75 words.",
                "user": "{{input}}",
            },
        ],
        "models": ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
        "dataset": [
            {"input": "I've been charged twice for my subscription this month and nobody is responding to my emails.", "expected": "Apologize, confirm the duplicate charge will be refunded within 3-5 business days, and provide a direct support contact."},
            {"input": "Your app keeps crashing every time I try to export my report. I have a deadline in 2 hours.", "expected": "Acknowledge urgency, provide immediate workaround steps, and escalate to engineering if the fix is unavailable."},
            {"input": "I cancelled my account 3 months ago but you're still charging my credit card.", "expected": "Apologize, confirm immediate cancellation and full refund of unauthorized charges, provide confirmation number."},
        ],
        "use_judge": False,
    },
    "Code Review": {
        "prompts": [
            {
                "label": "Prompt A — Thorough",
                "system": "You are a senior software engineer doing code review. Identify bugs, security issues, performance problems, and style violations. Be specific with line references. Format as a bulleted list.",
                "user": "Review this code:\n\n{{input}}",
            },
            {
                "label": "Prompt B — Summary Only",
                "system": "You are a code reviewer. Give a 2-3 sentence overall assessment and list only the top 2 critical issues. Be brief.",
                "user": "Review this code:\n\n{{input}}",
            },
        ],
        "models": ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
        "dataset": [
            {"input": "def get_user(id):\n    query = f\"SELECT * FROM users WHERE id={id}\"\n    return db.execute(query)", "expected": "Flag SQL injection vulnerability, suggest parameterized queries."},
            {"input": "import os\npassword = os.environ['PASSWORD']\nprint(f'Connected with {password}')", "expected": "Flag credential logging vulnerability."},
        ],
        "use_judge": True,
    },
    "Email Drafting": {
        "prompts": [
            {
                "label": "Prompt A — Formal",
                "system": "Draft professional business emails. Use formal language, clear subject lines, and structured paragraphs. Sign off appropriately.",
                "user": "{{input}}",
            },
            {
                "label": "Prompt B — Casual",
                "system": "Draft friendly, direct business emails. Conversational tone, concise. Get to the point fast.",
                "user": "{{input}}",
            },
        ],
        "models": ["claude-sonnet-4-6"],
        "dataset": [
            {"input": "Write an email to reschedule a client meeting that was set for tomorrow at 2pm. I have a conflict. Suggest Thursday or Friday instead.", "expected": "Polite reschedule request with two alternative times and apology for the short notice."},
            {"input": "Follow up with a prospect who went silent after a great demo call 2 weeks ago.", "expected": "Warm follow-up referencing the demo, asking if questions arose, soft call-to-action."},
        ],
        "use_judge": False,
    },
}

_SIMULATED_OUTPUTS = {
    "Prompt A — Empathetic": {
        "claude-sonnet-4-6": [
            "I'm truly sorry you've experienced this — a double charge is completely unacceptable and I understand how frustrating this must be. I've flagged your account for an immediate refund of the duplicate charge, which will appear within 3–5 business days. I'm also escalating your email thread to our billing team who will follow up today. You shouldn't have had to wait this long.",
            "I'm so sorry your app crashed right before your deadline — that's incredibly stressful and you deserved better from us. Here's an immediate workaround: try exporting as CSV instead of PDF from the File menu. If that fails, I can manually generate the report and email it to you within 15 minutes. I'm also paging our engineering team to prioritize this fix right now.",
        ],
        "claude-haiku-4-5-20251001": [
            "I sincerely apologize for the double charge. I can see the duplicate transaction and I'm processing a full refund now — you'll see it in 3–5 business days. I'm sorry our support team didn't respond faster. Your issue is now escalated.",
            "I'm sorry the app crashed with such a tight deadline. Please try exporting via File > Export > CSV as a workaround. If you still need help, reply here and I'll escalate to engineering immediately.",
        ],
    },
    "Prompt B — Direct": {
        "claude-sonnet-4-6": [
            "Duplicate charge confirmed. Refund initiated — 3–5 business days to your original payment method. Billing team notified; you'll receive email confirmation within 1 hour. Case #48821 for your records.",
            "Known export issue on builds prior to v2.4.1. Workaround: File > Export > Legacy Mode. Update to latest version to permanently fix. If deadline is imminent, email support@app.com with your account ID for a manual export.",
        ],
        "claude-haiku-4-5-20251001": [
            "Refund in progress for duplicate charge. ETA: 3–5 business days. Confirmation email sent.",
            "Try legacy export mode (File > Export > Legacy). Update app to v2.4.1 for permanent fix.",
        ],
    },
    "Prompt A — Thorough": {
        "claude-sonnet-4-6": [
            "**Critical Issues:**\n- **SQL Injection (Line 2)**: String interpolation directly in SQL query allows arbitrary code execution. Attacker can pass `1 OR 1=1` to dump entire table. Fix: use parameterized queries `cursor.execute(\"SELECT * FROM users WHERE id=%s\", (id,))`.\n- **No input validation**: `id` is never validated as an integer before use.\n\n**Style:**\n- Function lacks type hints and docstring\n- Consider returning `None` explicitly if user not found rather than relying on empty result",
        ],
        "claude-haiku-4-5-20251001": [
            "**Issues:**\n- SQL injection on line 2 — use parameterized queries\n- No input validation on `id`\n- Missing type hints",
        ],
    },
    "Prompt B — Summary Only": {
        "claude-sonnet-4-6": [
            "This code has a critical security vulnerability. **Top issues:** (1) SQL injection on line 2 — switch to parameterized queries immediately. (2) No input validation on `id` parameter.",
        ],
        "claude-haiku-4-5-20251001": [
            "Critical SQL injection vulnerability. Use parameterized queries. Add input validation.",
        ],
    },
}

_LATENCY_PROFILES = {
    "claude-sonnet-4-6": {"base": 680, "jitter": 220},
    "claude-haiku-4-5-20251001": {"base": 310, "jitter": 120},
}

_COST_PROFILES = {
    "claude-sonnet-4-6": {"input_per_k": 0.003, "output_per_k": 0.015},
    "claude-haiku-4-5-20251001": {"input_per_k": 0.00025, "output_per_k": 0.00125},
}

_SIMILARITY_PROFILES = {
    "claude-sonnet-4-6": {"base": 0.83, "jitter": 0.08},
    "claude-haiku-4-5-20251001": {"base": 0.74, "jitter": 0.09},
}


def simulate_run_single(prompt_label: str, model: str, case) -> dict:
    """
    Return a simulated PromptResult dict for one prompt×model×case combination.
    Provides realistic latency, token counts, cost, and similarity differences
    between Sonnet (higher quality, higher cost) and Haiku (faster, cheaper).
    """
    rng = random.Random(hash(prompt_label + model + case.input))

    lat = _LATENCY_PROFILES.get(model, {"base": 500, "jitter": 150})
    latency_ms = round(lat["base"] + rng.uniform(-lat["jitter"], lat["jitter"]), 1)

    input_tokens = rng.randint(180, 420)
    output_tokens = rng.randint(120, 360) if "sonnet" in model else rng.randint(80, 200)

    cost_p = _COST_PROFILES.get(model, {"input_per_k": 0.001, "output_per_k": 0.005})
    cost_usd = round((input_tokens * cost_p["input_per_k"] + output_tokens * cost_p["output_per_k"]) / 1000, 6)

    sim_p = _SIMILARITY_PROFILES.get(model, {"base": 0.78, "jitter": 0.08})
    similarity = round(min(0.98, max(0.55, sim_p["base"] + rng.uniform(-sim_p["jitter"], sim_p["jitter"]))), 3)

    outputs = _SIMULATED_OUTPUTS.get(prompt_label, {}).get(model, [])
    output_text = outputs[rng.randint(0, len(outputs) - 1)] if outputs else (
        f"[Simulated response for '{prompt_label}' using {model}]\n\n"
        f"This is a demo response showing how {model.split('-')[1].title()} handles your prompt. "
        f"Enable API credits to see live model output."
    )

    return {
        "prompt_label": prompt_label,
        "model": model,
        "input": case.input,
        "expected": case.expected,
        "output": output_text,
        "latency_ms": latency_ms,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "cost_usd": cost_usd,
        "similarity": similarity,
        "quality_score": None,
        "_simulated": True,
    }
