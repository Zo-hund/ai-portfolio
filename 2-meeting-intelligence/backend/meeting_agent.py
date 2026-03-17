import json
import re
import anthropic
from schemas import ActionItem, MeetingSummary
from simulator import simulate_meeting

MODEL = "claude-sonnet-4-6"

SYSTEM_PROMPT = """You are an expert meeting analyst. You extract structured information from raw meeting notes with precision.

Always respond with valid JSON matching the exact schema provided. Be specific about owners (use actual names mentioned),
priorities (high/medium/low based on urgency language), and due dates (extract exact dates or relative references like "by EOW").

If information is not present in the notes, use empty arrays or null — never fabricate details."""


def extract_summary(client: anthropic.Anthropic, notes: str, simulate: bool = False) -> MeetingSummary:
    if simulate:
        return simulate_meeting(notes)
    schema_description = """
{
  "title": "string - infer from context",
  "date": "string or null - meeting date if mentioned",
  "attendees": ["list of names mentioned"],
  "executive_summary": "3-5 sentence summary of what was discussed and decided",
  "key_decisions": ["list of concrete decisions made"],
  "action_items": [
    {
      "task": "specific task description",
      "owner": "person responsible (name from notes, or 'Team' if unclear)",
      "due_date": "string or null",
      "priority": "high | medium | low"
    }
  ],
  "next_steps": ["list of next steps in order"],
  "parking_lot": ["topics deferred or tabled for later"]
}"""

    # Turn 1: extract raw facts
    try:
        turn1 = client.messages.create(
            model=MODEL,
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Here are the raw meeting notes:\n\n{notes}\n\nFirst, identify: all attendees, all decisions made, all tasks assigned with owners, any dates mentioned, and any tabled topics."
            }]
        )
        facts = turn1.content[0].text

        # Turn 2: synthesize into schema
        turn2 = client.messages.create(
            model=MODEL,
            max_tokens=2048,
            system=SYSTEM_PROMPT,
            messages=[
                {"role": "user", "content": f"Raw meeting notes:\n\n{notes}"},
                {"role": "assistant", "content": facts},
                {"role": "user", "content": f"Now output ONLY a JSON object matching this schema exactly. No markdown, no explanation, just raw JSON:\n{schema_description}"}
            ]
        )
    except anthropic.RateLimitError:
        return simulate_meeting(notes)

    raw = turn2.content[0].text.strip()

    # Strip markdown code fences if present
    if raw.startswith("```"):
        raw = re.sub(r"^```[a-z]*\n?", "", raw)
        raw = re.sub(r"\n?```$", "", raw)

    data = json.loads(raw)
    return MeetingSummary(**data)


def summary_to_markdown(summary: MeetingSummary) -> str:
    lines = [
        f"# {summary.title}",
        f"**Date:** {summary.date or 'Not specified'}",
        f"**Attendees:** {', '.join(summary.attendees) if summary.attendees else 'Not listed'}",
        "",
        "## Executive Summary",
        summary.executive_summary,
        "",
        "## Key Decisions",
    ]
    for decision in summary.key_decisions:
        lines.append(f"- {decision}")

    lines += ["", "## Action Items", "| Task | Owner | Due Date | Priority |", "|------|-------|----------|----------|"]
    for item in summary.action_items:
        due = item.due_date or "—"
        lines.append(f"| {item.task} | {item.owner} | {due} | {item.priority.upper()} |")

    lines += ["", "## Next Steps"]
    for step in summary.next_steps:
        lines.append(f"1. {step}")

    if summary.parking_lot:
        lines += ["", "## Parking Lot"]
        for topic in summary.parking_lot:
            lines.append(f"- {topic}")

    return "\n".join(lines)
