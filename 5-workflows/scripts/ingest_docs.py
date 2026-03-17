#!/usr/bin/env python3
"""CLI: Ingest a PDF into the RAG Knowledge Assistant backend.

Usage:
    python ingest_docs.py --file path/to/doc.pdf
    python ingest_docs.py --dir ./docs --collection my-collection
"""
import argparse
import sys
import os
from pathlib import Path
import httpx

BASE_URL = os.getenv("RAG_BACKEND_URL", "http://localhost:8001")


def ingest_file(file_path: Path, verbose: bool = True) -> dict:
    if not file_path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")
    if file_path.suffix.lower() != ".pdf":
        raise ValueError(f"Only PDFs supported, got: {file_path.suffix}")

    if verbose:
        print(f"  Uploading {file_path.name}...")

    with open(file_path, "rb") as f:
        response = httpx.post(
            f"{BASE_URL}/upload",
            files={"file": (file_path.name, f, "application/pdf")},
            timeout=60.0
        )
    response.raise_for_status()
    result = response.json()

    if verbose:
        print(f"  ✓ {file_path.name}: {result['page_count']} pages, {result['chunk_count']} chunks (doc_id: {result['doc_id']})")
    return result


def main():
    parser = argparse.ArgumentParser(description="Ingest PDFs into the RAG Knowledge Assistant")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--file", type=Path, help="Single PDF file to ingest")
    group.add_argument("--dir", type=Path, help="Directory of PDFs to ingest")
    parser.add_argument("--collection", default="documents", help="ChromaDB collection name")
    parser.add_argument("--verbose", action="store_true", default=True)
    args = parser.parse_args()

    print(f"\nRAG Ingestion Tool → {BASE_URL}\n")

    try:
        # Health check
        health = httpx.get(f"{BASE_URL}/health", timeout=5.0)
        health.raise_for_status()
    except Exception as e:
        print(f"Error: Cannot connect to RAG backend at {BASE_URL}")
        print(f"Start it with: cd 1-knowledge-assistant/backend && uvicorn main:app --port 8001")
        sys.exit(1)

    files = [args.file] if args.file else sorted(args.dir.glob("*.pdf"))
    if not files:
        print("No PDF files found.")
        sys.exit(0)

    print(f"Ingesting {len(files)} file(s)...\n")
    success, failed = 0, 0

    for f in files:
        try:
            ingest_file(f, args.verbose)
            success += 1
        except Exception as e:
            print(f"  ✗ {f.name}: {e}")
            failed += 1

    print(f"\nDone: {success} succeeded, {failed} failed")


if __name__ == "__main__":
    main()
