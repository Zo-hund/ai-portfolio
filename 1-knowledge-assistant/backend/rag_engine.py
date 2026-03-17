import anthropic
import re
from typing import List, Dict, Any
from simulator import simulate_rag_answer

MODEL = "claude-sonnet-4-6"

SYSTEM_PROMPT = """You are a precise document Q&A assistant.

Answer questions ONLY based on the provided source chunks.
When using information from a chunk, cite it inline as [SOURCE_1], [SOURCE_2], etc.
If the answer cannot be found in the provided chunks, say so clearly.
Be concise and factual. Do not add information beyond what is in the sources."""


def build_context(chunks: List[Dict[str, Any]]) -> str:
    parts = []
    for i, chunk in enumerate(chunks, 1):
        page = chunk["metadata"].get("page_num", "?")
        parts.append(f"[SOURCE_{i}] (page {page}, relevance: {chunk['score']:.2f}):\n{chunk['text']}")
    return "\n\n---\n\n".join(parts)


def extract_citations(answer: str, chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    cited_nums = set(re.findall(r'\[SOURCE_(\d+)\]', answer))
    citations = []
    for num in sorted(cited_nums):
        idx = int(num) - 1
        if 0 <= idx < len(chunks):
            c = chunks[idx]
            citations.append({
                "chunk_id": c["chunk_id"],
                "text": c["text"][:200] + "..." if len(c["text"]) > 200 else c["text"],
                "page_num": c["metadata"].get("page_num", None),
                "score": round(c["score"], 3),
            })
    return citations


def answer_question(
    client: anthropic.Anthropic,
    question: str,
    chunks: List[Dict[str, Any]],
    simulate: bool = False,
) -> Dict[str, Any]:
    if simulate:
        return simulate_rag_answer(question)

    if not chunks:
        return {
            "answer": "No relevant documents found. Please upload a document first.",
            "citations": []
        }

    context = build_context(chunks)
    try:
        response = client.messages.create(
            model=MODEL,
            max_tokens=1024,
            system=SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Source chunks:\n\n{context}\n\nQuestion: {question}"
            }]
        )
    except anthropic.RateLimitError:
        return simulate_rag_answer(question)

    answer = response.content[0].text
    citations = extract_citations(answer, chunks)

    return {"answer": answer, "citations": citations}
