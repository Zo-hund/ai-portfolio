"""
ChromaDB vector store using the built-in DefaultEmbeddingFunction.
No sentence-transformers or PyTorch required.
"""
import chromadb
import os
from typing import List, Dict, Any
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
_ef = DefaultEmbeddingFunction()


def get_collection(collection_name: str = "documents"):
    client = chromadb.PersistentClient(path=PERSIST_DIR)
    return client.get_or_create_collection(
        name=collection_name,
        embedding_function=_ef,
        metadata={"hnsw:space": "cosine"}
    )


def add_document(
    doc_id: str,
    chunks: List[str],
    metadata: List[Dict[str, Any]],
    collection_name: str = "documents"
):
    collection = get_collection(collection_name)
    ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]
    collection.add(ids=ids, documents=chunks, metadatas=metadata)
    return ids


def query(
    question: str,
    n_results: int = 5,
    collection_name: str = "documents"
) -> List[Dict[str, Any]]:
    collection = get_collection(collection_name)
    results = collection.query(
        query_texts=[question],
        n_results=n_results,
        include=["documents", "metadatas", "distances"]
    )
    chunks = []
    for i in range(len(results["ids"][0])):
        chunks.append({
            "chunk_id": results["ids"][0][i],
            "text": results["documents"][0][i],
            "metadata": results["metadatas"][0][i],
            "score": 1 - results["distances"][0][i],
        })
    return chunks


def list_documents(collection_name: str = "documents") -> List[str]:
    collection = get_collection(collection_name)
    results = collection.get()
    doc_ids = set()
    for meta in results.get("metadatas", []):
        if meta and "doc_id" in meta:
            doc_ids.add(meta["doc_id"])
    return list(doc_ids)


def delete_document(doc_id: str, collection_name: str = "documents") -> int:
    collection = get_collection(collection_name)
    all_ids = collection.get()["ids"]
    to_delete = [id for id in all_ids if id.startswith(f"{doc_id}_chunk_")]
    if to_delete:
        collection.delete(ids=to_delete)
    return len(to_delete)
