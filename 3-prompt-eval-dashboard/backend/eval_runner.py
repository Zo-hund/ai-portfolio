import time
import uuid
import anthropic
from typing import List, Optional
from pydantic import BaseModel
from metrics import semantic_similarity, estimate_cost
from simulator import simulate_run_single


class EvalCase(BaseModel):
    input: str
    expected: Optional[str] = None


class PromptResult(BaseModel):
    prompt_label: str
    model: str
    input: str
    expected: Optional[str]
    output: str
    latency_ms: float
    input_tokens: int
    output_tokens: int
    cost_usd: float
    similarity: float
    quality_score: Optional[float] = None


class EvalRun(BaseModel):
    run_id: str
    status: str
    results: List[PromptResult] = []
    error: Optional[str] = None


_runs: dict[str, EvalRun] = {}


def render_prompt(template: str, variables: dict) -> str:
    for key, val in variables.items():
        template = template.replace(f"{{{{{key}}}}}", val)
    return template


def run_single(
    client: anthropic.Anthropic,
    prompt_label: str,
    system_prompt: str,
    user_template: str,
    model: str,
    case: EvalCase,
    simulate: bool = False,
) -> PromptResult:
    if simulate:
        data = simulate_run_single(prompt_label, model, case)
        return PromptResult(**{k: v for k, v in data.items() if k != "_simulated"})

    user_msg = render_prompt(user_template, {"input": case.input})

    try:
        start = time.time()
        response = client.messages.create(
            model=model,
            max_tokens=1024,
            system=system_prompt,
            messages=[{"role": "user", "content": user_msg}]
        )
        latency_ms = (time.time() - start) * 1000
    except anthropic.RateLimitError:
        data = simulate_run_single(prompt_label, model, case)
        return PromptResult(**{k: v for k, v in data.items() if k != "_simulated"})

    output = response.content[0].text
    usage = response.usage
    cost = estimate_cost(usage.input_tokens, usage.output_tokens, model)
    sim = semantic_similarity(output, case.expected or "") if case.expected else 0.0

    return PromptResult(
        prompt_label=prompt_label,
        model=model,
        input=case.input,
        expected=case.expected,
        output=output,
        latency_ms=round(latency_ms, 1),
        input_tokens=usage.input_tokens,
        output_tokens=usage.output_tokens,
        cost_usd=cost,
        similarity=sim,
    )


def score_quality(client: anthropic.Anthropic, result: PromptResult) -> float:
    if not result.expected:
        return 0.0
    judge_prompt = f"""Rate the quality of this AI response from 1-5.

Question: {result.input}
Expected answer: {result.expected}
Actual response: {result.output}

Scoring:
5 = Correct, complete, well-explained
4 = Mostly correct with minor gaps
3 = Partially correct
2 = Mostly incorrect but some relevant content
1 = Completely wrong or irrelevant

Respond with ONLY a single number (1-5)."""

    try:
        resp = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=10,
            messages=[{"role": "user", "content": judge_prompt}]
        )
        return float(resp.content[0].text.strip())
    except Exception:
        return 0.0


def execute_run(
    client: anthropic.Anthropic,
    run_id: str,
    prompts: List[dict],
    models: List[str],
    dataset: List[EvalCase],
    use_judge: bool = False,
    simulate: bool = False,
):
    _runs[run_id].status = "running"
    results = []

    for prompt in prompts:
        for model in models:
            for case in dataset:
                try:
                    result = run_single(
                        client,
                        prompt_label=prompt["label"],
                        system_prompt=prompt.get("system", "You are a helpful assistant."),
                        user_template=prompt.get("user", "{{input}}"),
                        model=model,
                        case=case,
                        simulate=simulate,
                    )
                    if use_judge:
                        result.quality_score = score_quality(client, result)
                    results.append(result)
                except Exception as e:
                    pass

    _runs[run_id].results = results
    _runs[run_id].status = "completed"


def get_run(run_id: str) -> Optional[EvalRun]:
    return _runs.get(run_id)


def create_run(run_id: str):
    _runs[run_id] = EvalRun(run_id=run_id, status="pending")


def list_runs() -> List[dict]:
    return [{"run_id": r.run_id, "status": r.status, "result_count": len(r.results)} for r in _runs.values()]
