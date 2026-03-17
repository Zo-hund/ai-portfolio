import os
import uuid
import json
import threading
from pathlib import Path
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import anthropic
from dotenv import load_dotenv

from eval_runner import EvalCase, execute_run, get_run, create_run, list_runs
from simulator import SAMPLE_INPUTS

load_dotenv()

app = FastAPI(title="Prompt Eval Dashboard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATASETS_DIR = Path("./datasets")
DATASETS_DIR.mkdir(exist_ok=True)


def get_client() -> anthropic.Anthropic:
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not set")
    return anthropic.Anthropic(api_key=api_key)


class PromptConfig(BaseModel):
    label: str
    system: str = "You are a helpful assistant."
    user: str = "{{input}}"


class RunRequest(BaseModel):
    prompts: List[PromptConfig]
    models: List[str] = ["claude-sonnet-4-6"]
    dataset: List[EvalCase]
    use_judge: bool = False
    simulate: bool = False


class DatasetUpload(BaseModel):
    name: str
    cases: List[EvalCase]


@app.post("/eval/run")
async def start_eval_run(request: RunRequest, background_tasks: BackgroundTasks):
    if not request.prompts:
        raise HTTPException(status_code=400, detail="At least one prompt required")
    if not request.dataset:
        raise HTTPException(status_code=400, detail="At least one eval case required")

    client = get_client()
    run_id = str(uuid.uuid4())[:8]
    create_run(run_id)

    prompts_dicts = [p.model_dump() for p in request.prompts]

    background_tasks.add_task(
        execute_run,
        client,
        run_id,
        prompts_dicts,
        request.models,
        request.dataset,
        request.use_judge,
        request.simulate,
    )
    return {"run_id": run_id, "status": "started"}


@app.get("/eval/run/{run_id}")
async def get_eval_run(run_id: str):
    run = get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return run


@app.get("/eval/runs")
async def get_all_runs():
    return {"runs": list_runs()}


@app.post("/eval/dataset")
async def save_dataset(payload: DatasetUpload):
    path = DATASETS_DIR / f"{payload.name}.jsonl"
    with open(path, "w") as f:
        for case in payload.cases:
            f.write(json.dumps(case.model_dump()) + "\n")
    return {"saved": str(path), "cases": len(payload.cases)}


@app.get("/eval/datasets")
async def list_datasets():
    files = list(DATASETS_DIR.glob("*.jsonl"))
    return {"datasets": [f.stem for f in files]}


@app.get("/eval/dataset/{name}")
async def load_dataset(name: str):
    path = DATASETS_DIR / f"{name}.jsonl"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Dataset not found")
    cases = []
    with open(path) as f:
        for line in f:
            if line.strip():
                cases.append(json.loads(line))
    return {"name": name, "cases": cases}


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Prompt Eval Dashboard API"}


@app.get("/demo/inputs")
async def demo_inputs():
    return {"inputs": SAMPLE_INPUTS}


@app.get("/")
async def root():
    return {"service": "Prompt Eval Dashboard API", "version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8003))
    print(f"Prompt Eval Dashboard API running at http://localhost:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
