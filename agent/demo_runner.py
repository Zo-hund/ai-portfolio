"""
demo_runner.py — Service launcher and health checker.
Starts all backend services and Vite frontend devservers and waits for them to be ready.
"""
import subprocess
import sys
import time
import os
import httpx

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SERVICES = [
    {
        "name": "Knowledge Assistant",
        "port": 8011,
        "dir": os.path.join(BASE, "1-knowledge-assistant", "backend"),
        "python": os.path.join(BASE, "1-knowledge-assistant", "backend", ".venv", "Scripts", "python.exe"),
    },
    {
        "name": "Meeting Intelligence",
        "port": 8012,
        "dir": os.path.join(BASE, "2-meeting-intelligence", "backend"),
        "python": os.path.join(BASE, "2-meeting-intelligence", "backend", ".venv", "Scripts", "python.exe"),
    },
    {
        "name": "Eval Dashboard",
        "port": 8003,
        "dir": os.path.join(BASE, "3-prompt-eval-dashboard", "backend"),
        "python": os.path.join(BASE, "3-prompt-eval-dashboard", "backend", ".venv", "Scripts", "python.exe"),
    },
]

FRONTENDS = [
    {
        "name": "Knowledge Assistant UI",
        "port": 5173,
        "dir": os.path.join(BASE, "1-knowledge-assistant", "frontend"),
        "cmd": ["npm", "run", "dev"],
    },
    {
        "name": "Meeting Intelligence UI",
        "port": 5174,
        "dir": os.path.join(BASE, "2-meeting-intelligence", "frontend"),
        "cmd": ["npm", "run", "dev"],
    },
    {
        "name": "Eval Dashboard UI",
        "port": 5175,
        "dir": os.path.join(BASE, "3-prompt-eval-dashboard", "frontend"),
        "cmd": ["npm", "run", "dev"],
    },
]

_processes = []


def launch_services() -> list:
    """Start all backend services and Vite frontends. Returns list of Popen handles."""
    global _processes
    for svc in SERVICES:
        print(f"  Starting {svc['name']} on :{svc['port']}...")
        proc = subprocess.Popen(
            [svc["python"], "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", str(svc["port"])],
            cwd=svc["dir"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        _processes.append(proc)
    for fe in FRONTENDS:
        print(f"  Starting {fe['name']} on :{fe['port']}...")
        proc = subprocess.Popen(
            fe["cmd"],
            cwd=fe["dir"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            shell=True,
        )
        _processes.append(proc)
    return _processes


def terminate_services():
    """Terminate all launched services and frontends."""
    for proc in _processes:
        try:
            proc.terminate()
        except Exception:
            pass


def wait_for_health(timeout: int = 45) -> dict:
    """
    Poll each backend service's /health endpoint and each frontend's GET /
    until all respond or timeout.
    Returns dict: {service_name: True/False}
    """
    status = {svc["name"]: False for svc in SERVICES}
    for fe in FRONTENDS:
        status[fe["name"]] = False

    deadline = time.time() + timeout

    print(f"  Waiting up to {timeout}s for services to be healthy...")
    while time.time() < deadline:
        all_up = True
        for svc in SERVICES:
            if status[svc["name"]]:
                continue
            try:
                r = httpx.get(f"http://localhost:{svc['port']}/health", timeout=2.0)
                if r.status_code == 200:
                    status[svc["name"]] = True
                    print(f"  [OK] {svc['name']} is up")
                else:
                    all_up = False
            except Exception:
                all_up = False
        for fe in FRONTENDS:
            if status[fe["name"]]:
                continue
            try:
                r = httpx.get(f"http://localhost:{fe['port']}/", timeout=3.0)
                if r.status_code == 200:
                    status[fe["name"]] = True
                    print(f"  [OK] {fe['name']} UI ready")
                else:
                    all_up = False
            except Exception:
                all_up = False
        if all_up:
            break
        time.sleep(2)

    for name, up in status.items():
        if not up:
            print(f"  [!!] {name} did not respond in time")

    return status
