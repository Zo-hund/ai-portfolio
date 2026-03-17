#!/usr/bin/env python3
"""CLI: Analyze meeting notes and export as structured markdown.

Usage:
    python export_meeting.py --input notes.txt --output summary.md
    python export_meeting.py --input notes.txt  # prints to stdout
    echo "Meeting notes..." | python export_meeting.py --stdin
"""
import argparse
import sys
import os
from pathlib import Path
import httpx
import json

BASE_URL = os.getenv("MEETING_BACKEND_URL", "http://localhost:8002")


def analyze_notes(notes: str) -> dict:
    response = httpx.post(
        f"{BASE_URL}/analyze",
        json={"notes": notes},
        timeout=30.0
    )
    response.raise_for_status()
    return response.json()


def export_markdown(summary: dict) -> str:
    response = httpx.post(
        f"{BASE_URL}/export/markdown",
        json={"summary": summary},
        timeout=10.0
    )
    response.raise_for_status()
    return response.text


def main():
    parser = argparse.ArgumentParser(description="Analyze meeting notes → structured markdown")
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--input", type=Path, help="Input notes file (.txt or .md)")
    source.add_argument("--stdin", action="store_true", help="Read notes from stdin")
    parser.add_argument("--output", type=Path, help="Output markdown file (default: stdout)")
    parser.add_argument("--json", action="store_true", help="Output raw JSON instead of markdown")
    args = parser.parse_args()

    # Read notes
    if args.stdin:
        notes = sys.stdin.read()
    else:
        if not args.input.exists():
            print(f"Error: File not found: {args.input}", file=sys.stderr)
            sys.exit(1)
        notes = args.input.read_text(encoding="utf-8")

    if not notes.strip():
        print("Error: No notes provided.", file=sys.stderr)
        sys.exit(1)

    print(f"Analyzing meeting notes ({len(notes)} chars)...", file=sys.stderr)

    try:
        summary = analyze_notes(notes)
    except Exception as e:
        print(f"Error connecting to meeting backend: {e}", file=sys.stderr)
        print(f"Start it with: cd 2-meeting-intelligence/backend && uvicorn main:app --port 8002", file=sys.stderr)
        sys.exit(1)

    if args.json:
        output_text = json.dumps(summary, indent=2)
    else:
        output_text = export_markdown(summary)

    if args.output:
        args.output.write_text(output_text, encoding="utf-8")
        print(f"✓ Saved to {args.output}", file=sys.stderr)
    else:
        print(output_text)


if __name__ == "__main__":
    main()
