"""
run.py — Entry point for the AI Portfolio agentic demo system.

Usage:
    cd C:\\Users\\Owner\\ai-portfolio
    python agent/run.py [--no-launch] [--no-wait] [--no-push]

Options:
    --no-launch   Skip launching services (assume they're already running)
    --no-wait     Skip health check polling (go straight to demos)
    --no-push     Skip git push of the demo report
"""
import sys
import os

# Ensure UTF-8 output on Windows terminals
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# Load ANTHROPIC_API_KEY from the knowledge assistant .env (all projects share same key)
def _load_env():
    env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)),
                            "1-knowledge-assistant", "backend", ".env")
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())

_load_env()

from demo_runner import launch_services, wait_for_health
from orchestrator import run_orchestrator

def main():
    args = sys.argv[1:]
    skip_launch = "--no-launch" in args
    skip_wait = "--no-wait" in args
    skip_push = "--no-push" in args

    print("=" * 60)
    print("  AI Portfolio — Agentic Demo System")
    print("=" * 60)

    procs = []
    if not skip_launch:
        print("\n[1/3] Launching backend services...")
        procs = launch_services()
    else:
        print("\n[1/3] Skipping service launch (--no-launch)")

    health = {}
    if not skip_wait:
        print("\n[2/3] Waiting for health checks...")
        health = wait_for_health(timeout=45)
    else:
        print("\n[2/3] Skipping health check (--no-wait)")
        # Assume all healthy
        health = {
            "Knowledge Assistant": True,
            "Meeting Intelligence": True,
            "Eval Dashboard": True,
        }

    healthy_count = sum(1 for v in health.values() if v)
    print(f"\n  {healthy_count}/{len(health)} services healthy")

    if healthy_count == 0 and not skip_wait:
        print("\n  No services are healthy. Cannot run demos.")
        print("  Try: python agent/run.py --no-launch (if services are already running)")
        _cleanup(procs)
        sys.exit(1)

    print("\n[3/3] Running Claude orchestrator + demos...")
    report_path = run_orchestrator(health)

    print("\n" + "=" * 60)
    print(f"  Done! Report saved to:")
    print(f"  {report_path}")
    print("=" * 60)

    if report_path and os.path.exists(report_path) and not skip_push:
        from push_report import push_report
        push_report(report_path)

    if report_path and os.path.exists(report_path):
        print("\n--- Report Preview (first 50 lines) ---\n")
        with open(report_path, encoding="utf-8") as f:
            lines = f.readlines()
        print("".join(lines[:50]))
        if len(lines) > 50:
            print(f"  ... ({len(lines) - 50} more lines in full report)")

    _cleanup(procs)


def _cleanup(procs):
    if procs:
        print("\n  Stopping services...")
        for p in procs:
            try:
                p.terminate()
            except Exception:
                pass


if __name__ == "__main__":
    main()
