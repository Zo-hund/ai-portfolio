import os
import uuid
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import anthropic
from dotenv import load_dotenv
import PyPDF2
import io

from embeddings import chunk_text
from vector_store import add_document, query, list_documents, delete_document
from rag_engine import answer_question
from simulator import SAMPLE_INPUTS

load_dotenv()

app = FastAPI(title="AI Knowledge Assistant API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_client() -> anthropic.Anthropic:
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not set")
    return anthropic.Anthropic(api_key=api_key)


class QueryRequest(BaseModel):
    question: str
    session_id: str = "default"
    n_results: int = 5
    simulate: bool = False


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    content = await file.read()
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(content))
        pages = []
        for i, page in enumerate(reader.pages):
            text = page.extract_text() or ""
            if text.strip():
                pages.append({"text": text, "page_num": i + 1})
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {e}")

    if not pages:
        raise HTTPException(status_code=400, detail="No extractable text found in PDF")

    doc_id = str(uuid.uuid4())[:8]
    all_chunks = []
    all_metadata = []

    for page in pages:
        chunks = chunk_text(page["text"])
        for chunk in chunks:
            all_chunks.append(chunk)
            all_metadata.append({
                "doc_id": doc_id,
                "filename": file.filename,
                "page_num": page["page_num"],
            })

    if not all_chunks:
        raise HTTPException(status_code=400, detail="No content chunks extracted")

    add_document(doc_id, all_chunks, all_metadata)

    return {
        "doc_id": doc_id,
        "filename": file.filename,
        "page_count": len(reader.pages),
        "chunk_count": len(all_chunks),
    }


@app.post("/query")
async def query_documents(request: QueryRequest):
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    client = get_client()
    chunks = query(request.question, n_results=request.n_results)

    return answer_question(client, request.question, chunks, simulate=request.simulate)


@app.get("/demo/inputs")
async def demo_inputs():
    return {"inputs": SAMPLE_INPUTS}


@app.get("/documents")
async def get_documents():
    return {"documents": list_documents()}


@app.delete("/documents/{doc_id}")
async def remove_document(doc_id: str):
    count = delete_document(doc_id)
    return {"deleted_chunks": count}


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "AI Knowledge Assistant API"}


@app.get("/")
async def root():
    return {
        "service": "AI Knowledge Assistant API",
        "endpoints": {
            "upload": "POST /upload (multipart PDF)",
            "query": "POST /query",
            "documents": "GET /documents",
            "health": "GET /health"
        }
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    print(f"AI Knowledge Assistant API running at http://localhost:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="info")
