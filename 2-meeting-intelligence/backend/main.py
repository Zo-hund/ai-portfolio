import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
import anthropic
from dotenv import load_dotenv

from schemas import AnalyzeRequest, ExportRequest, MeetingSummary
from meeting_agent import extract_summary, summary_to_markdown
from simulator import SAMPLE_INPUTS

load_dotenv()

app = FastAPI(title="Meeting Intelligence API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_client() -> anthropic.Anthropic:
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not set in environment")
    return anthropic.Anthropic(api_key=api_key)


@app.post("/analyze", response_model=MeetingSummary)
async def analyze_meeting(request: AnalyzeRequest):
    if not request.notes.strip():
        raise HTTPException(status_code=400, detail="Meeting notes cannot be empty")
    client = get_client()
    try:
        return extract_summary(client, request.notes, simulate=request.simulate)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/demo/inputs")
async def demo_inputs():
    return {"inputs": SAMPLE_INPUTS}


@app.post("/export/markdown", response_class=PlainTextResponse)
async def export_markdown(request: ExportRequest):
    return summary_to_markdown(request.summary)


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Meeting Intelligence API"}


@app.get("/")
async def root():
    return {
        "service": "Meeting Intelligence API",
        "endpoints": {
            "analyze": "POST /analyze",
            "export_markdown": "POST /export/markdown",
            "health": "GET /health"
        }
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8002))
    print(f"Meeting Intelligence API running at http://localhost:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
