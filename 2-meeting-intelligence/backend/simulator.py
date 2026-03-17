"""
simulator.py — Rate-limit-safe demo responses for Meeting Intelligence.
Returns realistic MeetingSummary objects without calling the Anthropic API.
"""
from schemas import MeetingSummary, ActionItem

SAMPLE_INPUTS = {
    "Sprint Retro": (
        "Sprint 23 Retrospective — March 14, 2026\n"
        "Attendees: Marcus Chen (EM), Priya Nair (Backend), Devon Wallace (Frontend), Aisha Okafor (QA)\n\n"
        "What went well:\n"
        "- Shipped auth refactor 2 days early\n"
        "- Daily standups stayed under 15 min\n"
        "- Zero P0 bugs in prod this sprint\n\n"
        "What didn't go well:\n"
        "- Sprint velocity dropped from 42 to 31 story points — 3 tickets blocked on design review\n"
        "- Priya spent 2 days fighting flaky CI pipeline instead of feature work\n"
        "- No definition of done for the search feature caused a 3-day rework loop\n\n"
        "Action items:\n"
        "- Marcus to unblock design review bottleneck by getting async approval process by EOW\n"
        "- Devon to fix flaky Cypress tests by next Monday — caused 4 failed builds\n"
        "- Aisha to write DoD template for search feature by Wed\n"
        "- Priya to document CI fix in runbook so it doesn't recur\n\n"
        "Decisions made:\n"
        "- Moving to 2-week sprints starting Sprint 25 (team voted 4-0)\n"
        "- Dropping story point estimation for bugs — time-box to 4h then escalate\n\n"
        "Parking lot:\n"
        "- Discuss on-call rotation fairness in next 1:1s\n"
        "- Evaluate whether to migrate from Jenkins to GitHub Actions"
    ),
    "Sales QBR": (
        "Q1 2026 Sales QBR — March 31, 2026\n"
        "Attendees: Sandra Liu (VP Sales), Tobias Grant (AE - Enterprise), Mei Watkins (AE - Mid-Market), Jordan Reese (SDR Lead)\n\n"
        "Q1 Results:\n"
        "- Total ARR added: $2.1M vs $2.4M target (88% attainment)\n"
        "- Tobias: 112% quota — closed Meridian Financial ($480K) and DataSync Corp ($210K)\n"
        "- Mei: 74% quota — lost 2 deals to competitor on pricing; Helix Inc deal pushed to Q2\n"
        "- Jordan: 91 SQLs generated vs 80 target; avg response time improved from 4.2h to 1.8h\n\n"
        "Key deals:\n"
        "- Meridian Financial: 3-year deal, expansion opportunity in APAC division by Q3\n"
        "- Helix Inc ($340K): CFO approval pending, expected close April 15\n"
        "- Contested: GreenBridge lost to Acme AI on price — need to revisit discount authority\n\n"
        "Decisions:\n"
        "- Sandra approved 15% discount floor for deals $200K+ without VP sign-off (up from 10%)\n"
        "- Q2 focus: vertical expansion into healthcare — Sandra to present ICP update by April 7\n"
        "- Implement mutual action plans for all deals >$100K starting immediately\n\n"
        "Action items:\n"
        "- Tobias: Send Meridian APAC intro deck to their Singapore team by April 3\n"
        "- Mei: Schedule executive alignment call for Helix Inc by April 5\n"
        "- Jordan: Hire 2 more SDRs by end of April — requisition approved\n"
        "- Sandra: Update comp plan for Q2 healthcare vertical incentive by April 10\n\n"
        "Parking lot:\n"
        "- Review pricing tier structure in Q2 strategy offsite\n"
        "- Investigate win/loss data for deals lost to Acme AI"
    ),
    "AI Roadmap": (
        "AI Product Roadmap Planning — March 17, 2026\n"
        "Attendees: Rena Park (CPO), David Kimura (VP Eng), Fatima Hassan (PM - AI Features), Alex Torres (ML Lead)\n\n"
        "Context: Competing products launched AI copilots in Q4 2025. Customer feedback shows 68% want AI-assisted workflows.\n\n"
        "Q2 priorities discussed:\n"
        "1. Smart Summarization — auto-summarize long threads in app (Alex: 3 sprints, low risk)\n"
        "2. AI Search — semantic search across user's documents (Alex: 6 sprints, needs embedding infra)\n"
        "3. Workflow Automation copilot — suggest next actions from context (Rena: highest strategic value; David: 8+ sprints, high complexity)\n\n"
        "Technical decisions:\n"
        "- Use Claude API (claude-sonnet-4-6) as primary LLM — Fatima to get contract signed by March 25\n"
        "- Build prompt layer abstraction so we can swap models without rewiring features — Alex to spec by March 20\n"
        "- Start with RAG for AI Search before evaluating fine-tuning — revisit in Q3 based on accuracy metrics\n"
        "- No on-prem LLM this year; defer to Q1 2027 pending enterprise customer demand\n\n"
        "Decisions made:\n"
        "- Ship Smart Summarization in Q2 (target: May 15 GA)\n"
        "- AI Search moves to Q3 — needs 6 weeks of embedding infrastructure work first\n"
        "- Workflow Automation scoped for Q4 — Rena to write PRD by April 1\n\n"
        "Action items:\n"
        "- Fatima: Finalize Claude API contract by March 25\n"
        "- Alex: Write prompt abstraction layer spec by March 20\n"
        "- David: Allocate 2 engineers to summarization feature by March 18\n"
        "- Rena: Draft Workflow Automation PRD by April 1\n\n"
        "Parking lot:\n"
        "- Evaluate open-source alternatives to Claude for cost benchmarking\n"
        "- Define AI feature usage metrics for Q2 OKRs"
    ),
}

_SPRINT_RETRO = MeetingSummary(
    title="Sprint 23 Retrospective",
    date="March 14, 2026",
    attendees=["Marcus Chen", "Priya Nair", "Devon Wallace", "Aisha Okafor"],
    executive_summary=(
        "Sprint 23 closed with velocity at 31/42 story points due to design review bottlenecks and CI instability. "
        "The auth refactor shipped 2 days early and zero production incidents occurred. "
        "The team voted unanimously to switch to 2-week sprints starting Sprint 25 and to eliminate story-point estimates for bug tickets. "
        "Four action items were assigned to resolve the root causes of velocity loss."
    ),
    key_decisions=[
        "Switch to 2-week sprint cadence starting Sprint 25 (unanimous vote)",
        "Bug tickets will be time-boxed to 4 hours then escalated — no story point estimation",
        "Async design approval process to replace synchronous review bottleneck",
    ],
    action_items=[
        ActionItem(task="Create async design approval process to unblock blocked tickets", owner="Marcus Chen", due_date="EOW", priority="high"),
        ActionItem(task="Fix flaky Cypress tests causing CI failures", owner="Devon Wallace", due_date="Next Monday", priority="high"),
        ActionItem(task="Write Definition of Done template for search feature", owner="Aisha Okafor", due_date="Wednesday", priority="medium"),
        ActionItem(task="Document CI fix in team runbook", owner="Priya Nair", due_date="EOW", priority="low"),
    ],
    next_steps=[
        "Marcus publishes async design approval process by Friday",
        "Devon resolves flaky test suite by Monday standup",
        "Sprint 24 planning — apply new DoD template to search tickets",
        "Announce 2-week sprint cadence change to stakeholders",
    ],
    parking_lot=[
        "On-call rotation fairness — discuss in 1:1s",
        "Evaluate Jenkins → GitHub Actions migration",
    ],
)

_SALES_QBR = MeetingSummary(
    title="Q1 2026 Sales Quarterly Business Review",
    date="March 31, 2026",
    attendees=["Sandra Liu", "Tobias Grant", "Mei Watkins", "Jordan Reese"],
    executive_summary=(
        "Q1 closed at 88% of ARR target ($2.1M of $2.4M). Tobias overperformed at 112% quota with two major enterprise closes. "
        "Mei finished at 74% quota following two competitive losses on pricing. "
        "The team approved an increased discount authority floor and agreed to focus Q2 expansion on the healthcare vertical. "
        "The Helix Inc deal ($340K) is expected to close April 15 pending CFO approval."
    ),
    key_decisions=[
        "Discount authority floor raised to 15% for deals $200K+ without VP sign-off",
        "Q2 vertical focus: healthcare — Sandra to deliver updated ICP by April 7",
        "Mutual action plans mandatory for all deals exceeding $100K starting immediately",
    ],
    action_items=[
        ActionItem(task="Send Meridian Financial APAC intro deck to Singapore team", owner="Tobias Grant", due_date="April 3", priority="high"),
        ActionItem(task="Schedule executive alignment call for Helix Inc", owner="Mei Watkins", due_date="April 5", priority="high"),
        ActionItem(task="Update comp plan with Q2 healthcare vertical incentive", owner="Sandra Liu", due_date="April 10", priority="high"),
        ActionItem(task="Hire 2 additional SDRs — requisition approved", owner="Jordan Reese", due_date="End of April", priority="medium"),
    ],
    next_steps=[
        "Tobias sends Meridian APAC deck by April 3",
        "Mei schedules Helix executive call this week",
        "Sandra finalizes healthcare ICP and presents to team April 7",
        "Jordan posts SDR job reqs by April 2",
    ],
    parking_lot=[
        "Pricing tier structure review — Q2 strategy offsite",
        "Win/loss analysis for deals lost to Acme AI",
    ],
)

_AI_ROADMAP = MeetingSummary(
    title="AI Product Roadmap Planning",
    date="March 17, 2026",
    attendees=["Rena Park", "David Kimura", "Fatima Hassan", "Alex Torres"],
    executive_summary=(
        "The team prioritized three AI features for the next three quarters in response to competitive pressure and 68% customer demand. "
        "Smart Summarization is confirmed for Q2 GA (May 15 target). AI Search moved to Q3 due to embedding infrastructure requirements. "
        "Workflow Automation Copilot is scoped for Q4. Claude API was selected as the primary LLM with a prompt abstraction layer "
        "to preserve model-swap flexibility."
    ),
    key_decisions=[
        "Smart Summarization ships Q2 GA — target May 15",
        "AI Search deferred to Q3 pending 6-week embedding infrastructure build",
        "Workflow Automation Copilot scoped for Q4 — PRD due April 1",
        "Claude API (claude-sonnet-4-6) selected as primary LLM",
        "Prompt abstraction layer required before any feature ships",
        "No on-prem LLM in 2026 — revisit Q1 2027",
    ],
    action_items=[
        ActionItem(task="Finalize Claude API contract", owner="Fatima Hassan", due_date="March 25", priority="high"),
        ActionItem(task="Write prompt abstraction layer technical spec", owner="Alex Torres", due_date="March 20", priority="high"),
        ActionItem(task="Allocate 2 engineers to Smart Summarization feature", owner="David Kimura", due_date="March 18", priority="high"),
        ActionItem(task="Draft Workflow Automation Copilot PRD", owner="Rena Park", due_date="April 1", priority="medium"),
    ],
    next_steps=[
        "Alex delivers prompt layer spec by March 20",
        "David assigns engineers to summarization by March 18",
        "Fatima closes Claude API contract by March 25",
        "Smart Summarization sprint kickoff next planning cycle",
    ],
    parking_lot=[
        "Open-source LLM cost benchmarking vs Claude",
        "Define AI feature usage metrics for Q2 OKRs",
    ],
)


def simulate_meeting(notes: str) -> MeetingSummary:
    """Return a simulated MeetingSummary based on keywords in the notes."""
    n = notes.lower()
    if any(w in n for w in ["sprint", "retro", "velocity", "story point", "standup", "ci", "qa", "bug", "backend", "frontend"]):
        return _SPRINT_RETRO
    if any(w in n for w in ["qbr", "quota", "arr", "sales", "pipeline", "deal", "ae ", "sdr", "revenue", "close", "mrr"]):
        return _SALES_QBR
    if any(w in n for w in ["roadmap", "ai feature", "llm", "copilot", "ml", "product", "prd", "embedding", "model", "anthropic", "claude"]):
        return _AI_ROADMAP
    return _SPRINT_RETRO
