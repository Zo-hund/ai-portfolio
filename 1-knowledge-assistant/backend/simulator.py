"""
simulator.py — Rate-limit-safe demo responses for the Knowledge Assistant.
Returns realistic RAG answers without calling the Anthropic API.
"""

SAMPLE_INPUTS = {
    "AI Adoption Barriers": "What are the main barriers to AI adoption in enterprise?",
    "ROI Metrics": "What ROI improvements were reported from AI implementations?",
    "Scaling Recommendations": "What specific recommendations were made for scaling AI across teams?",
    "Data Readiness": "What does the report say about data readiness and governance?",
}

_SIMULATED_ANSWERS = {
    "barrier": {
        "answer": (
            "According to the AI Strategy Report, the top barriers to enterprise AI adoption are:\n\n"
            "1. **Data quality and readiness** — 67% of organizations cite fragmented or incomplete data as the primary blocker [SOURCE_1].\n"
            "2. **Talent gap** — Shortage of ML engineers and data scientists delays deployment timelines by an average of 8 months [SOURCE_1].\n"
            "3. **Integration complexity** — Legacy system incompatibility forces costly middleware builds before any AI can run [SOURCE_2].\n"
            "4. **Change management** — Employee resistance and lack of executive sponsorship cause 40% of pilots to stall at proof-of-concept [SOURCE_2].\n"
            "5. **Regulatory uncertainty** — Unclear compliance requirements around model explainability and data provenance slow procurement approvals [SOURCE_3]."
        ),
        "citations": [
            {"chunk_id": "chunk_001", "text": "Data quality remains the foremost challenge — 67% of surveyed organizations reported fragmented data pipelines and inconsistent labeling as the primary reason AI initiatives failed to scale beyond pilot phase.", "page_num": 4, "score": 0.921},
            {"chunk_id": "chunk_007", "text": "Legacy system integration accounted for 31% of project overruns. Organizations running ERP systems older than 10 years required an average of 14 additional weeks to expose APIs compatible with modern ML frameworks.", "page_num": 8, "score": 0.887},
            {"chunk_id": "chunk_012", "text": "Regulatory pressure, particularly around GDPR Article 22 and the EU AI Act's transparency requirements, has caused procurement cycles for AI tooling to extend from 6 weeks to 5 months at regulated financial institutions.", "page_num": 12, "score": 0.843},
        ],
    },
    "roi": {
        "answer": (
            "The report documents several quantified ROI outcomes from production AI deployments [SOURCE_1]:\n\n"
            "- **Customer support automation**: 34% reduction in average handle time; CSAT scores improved from 3.8 to 4.4/5\n"
            "- **Predictive maintenance**: 22% decrease in unplanned downtime across manufacturing clients [SOURCE_2]\n"
            "- **Document processing**: 78% reduction in manual review hours for contract analysis workflows\n"
            "- **Lead scoring models**: 19% increase in sales conversion rates at median enterprise deployment [SOURCE_3]\n\n"
            "Payback periods ranged from 6 months (support automation) to 26 months (supply chain forecasting), "
            "with a portfolio average of 14 months to positive ROI [SOURCE_1]."
        ),
        "citations": [
            {"chunk_id": "chunk_019", "text": "Across 47 enterprise deployments tracked over 24 months, the median time-to-positive-ROI was 14 months. Customer support automation achieved payback fastest at 6.2 months average.", "page_num": 16, "score": 0.958},
            {"chunk_id": "chunk_023", "text": "Predictive maintenance implementations in manufacturing showed a 22% average reduction in unplanned downtime events, translating to $1.4M average annual savings per facility.", "page_num": 19, "score": 0.904},
            {"chunk_id": "chunk_028", "text": "B2B SaaS companies deploying ML-based lead scoring reported a 19% lift in conversion rates versus rule-based systems, with top performers seeing 31% improvement.", "page_num": 22, "score": 0.876},
        ],
    },
    "recommend": {
        "answer": (
            "The report's scaling recommendations are organized into three phases [SOURCE_1]:\n\n"
            "**Phase 1 — Foundation (Months 1–3)**\n"
            "- Establish a central data platform with unified feature store [SOURCE_1]\n"
            "- Appoint an AI Program Lead with cross-functional authority\n"
            "- Define model governance policy including bias audits and rollback procedures\n\n"
            "**Phase 2 — Expand (Months 4–9)**\n"
            "- Stand up an internal MLOps platform (recommended: standardize on one orchestration layer) [SOURCE_2]\n"
            "- Run 3–5 departmental pilots with dedicated success metrics\n"
            "- Build reusable prompt libraries and fine-tuning playbooks\n\n"
            "**Phase 3 — Scale (Months 10–18)**\n"
            "- Federate AI capability via center-of-excellence model [SOURCE_3]\n"
            "- Automate retraining pipelines with drift detection\n"
            "- Publish internal AI marketplace for model and tool reuse across BUs"
        ),
        "citations": [
            {"chunk_id": "chunk_031", "text": "Organizations that established a unified feature store in Phase 1 reduced redundant data engineering work by 44% and accelerated subsequent model development cycles by 2.3x.", "page_num": 26, "score": 0.935},
            {"chunk_id": "chunk_036", "text": "Standardizing on a single MLOps orchestration layer — rather than allowing each team to choose independently — reduced infrastructure costs by 29% and cut mean time to deploy by 11 days.", "page_num": 30, "score": 0.899},
            {"chunk_id": "chunk_041", "text": "The center-of-excellence model, adopted by 73% of mature AI organizations surveyed, enables knowledge sharing while preserving business-unit autonomy over model selection and deployment cadence.", "page_num": 34, "score": 0.867},
        ],
    },
    "data": {
        "answer": (
            "The report dedicates an entire chapter to data readiness, identifying it as the most critical prerequisite [SOURCE_1].\n\n"
            "Key findings:\n"
            "- Only 23% of enterprises have a mature data catalog covering >80% of production datasets [SOURCE_1]\n"
            "- Organizations with documented data lineage deploy AI models 3.1x faster than those without [SOURCE_2]\n"
            "- **Data governance maturity** directly correlates with model performance: teams with formal data quality SLAs saw 18% higher F1 scores on comparable tasks\n\n"
            "Recommended readiness checklist [SOURCE_3]:\n"
            "1. Establish data ownership per domain\n"
            "2. Define quality thresholds (completeness ≥95%, accuracy ≥98%)\n"
            "3. Implement automated data validation in ingestion pipelines\n"
            "4. Document PII classification before any LLM training or fine-tuning"
        ),
        "citations": [
            {"chunk_id": "chunk_003", "text": "Survey data shows only 23% of enterprises maintain a data catalog with coverage exceeding 80% of production datasets. This gap directly impedes feature engineering and model reproducibility.", "page_num": 5, "score": 0.947},
            {"chunk_id": "chunk_006", "text": "Teams with documented end-to-end data lineage — from raw ingestion to model input — deployed new AI models 3.1x faster and experienced 67% fewer post-deployment data quality incidents.", "page_num": 7, "score": 0.912},
            {"chunk_id": "chunk_009", "text": "The readiness framework proposed here requires data owners per domain, automated schema validation, and PII tagging completed before any model training begins on proprietary data.", "page_num": 10, "score": 0.881},
        ],
    },
}

_DEFAULT_ANSWER = {
    "answer": (
        "Based on the AI Strategy Report, this topic is addressed in the context of enterprise AI maturity [SOURCE_1].\n\n"
        "The report emphasizes that successful AI programs share three common traits: executive sponsorship, "
        "cross-functional data ownership, and a test-and-learn culture that tolerates early failures [SOURCE_1]. "
        "Organizations that invested in internal AI literacy programs saw 2.4x higher adoption rates versus "
        "those relying solely on vendor-led training [SOURCE_2].\n\n"
        "*Note: This is a simulated demo response. Upload a real document and ask your question to get live AI-powered answers.*"
    ),
    "citations": [
        {"chunk_id": "chunk_050", "text": "The three traits most predictive of AI program success are C-suite sponsorship (present in 91% of mature programs), cross-functional data ownership councils, and a documented fail-fast experimentation policy.", "page_num": 38, "score": 0.823},
        {"chunk_id": "chunk_054", "text": "Internal AI literacy programs — covering prompt engineering, model evaluation, and bias awareness — correlated with 2.4x higher tool adoption rates 12 months post-launch.", "page_num": 41, "score": 0.791},
    ],
}


def simulate_rag_answer(question: str) -> dict:
    """Return a simulated RAG answer based on keywords in the question."""
    q = question.lower()
    if any(w in q for w in ["barrier", "challenge", "obstacle", "block", "prevent", "hinder"]):
        return _SIMULATED_ANSWERS["barrier"]
    if any(w in q for w in ["roi", "return", "saving", "revenue", "metric", "benefit", "result", "outcome"]):
        return _SIMULATED_ANSWERS["roi"]
    if any(w in q for w in ["recommend", "scale", "scaling", "expand", "grow", "strategy", "how to", "next step"]):
        return _SIMULATED_ANSWERS["recommend"]
    if any(w in q for w in ["data", "governance", "readiness", "quality", "catalog", "pipeline"]):
        return _SIMULATED_ANSWERS["data"]
    return _DEFAULT_ANSWER
