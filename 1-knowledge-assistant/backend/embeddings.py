"""
Embeddings using ChromaDB's built-in default embedding function.
This uses a lightweight ONNX model (~45MB) instead of requiring PyTorch.
ChromaDB downloads the model automatically on first use.
"""
import re
from typing import List
import chromadb
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

_ef = None


def get_embedding_function():
    global _ef
    if _ef is None:
        _ef = DefaultEmbeddingFunction()
    return _ef


def embed(texts: List[str]) -> List[List[float]]:
    ef = get_embedding_function()
    return [list(v) for v in ef(texts)]


def chunk_text(text: str, chunk_size: int = 512, overlap: int = 50) -> List[str]:
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    chunks = []
    current: List[str] = []
    current_len = 0

    for sentence in sentences:
        words = sentence.split()
        if current_len + len(words) > chunk_size and current:
            chunks.append(" ".join(current))
            overlap_words = current[-overlap:] if len(current) > overlap else current
            current = overlap_words.copy()
            current_len = len(current)
        current.extend(words)
        current_len += len(words)

    if current:
        chunks.append(" ".join(current))

    return [c for c in chunks if len(c.strip()) > 20]
