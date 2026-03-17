def push_report(report_path: str):
    """Git add/commit/push the new report. Silently skips if git not configured."""
    import subprocess, os
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    rel = os.path.relpath(report_path, root)
    ts = os.path.basename(report_path).replace("demo_report_", "").replace(".md", "")
    cmds = [
        ["git", "add", rel],
        ["git", "commit", "-m", f"report: demo run {ts}"],
        ["git", "push"],
    ]
    for cmd in cmds:
        r = subprocess.run(cmd, cwd=root, capture_output=True, text=True)
        if r.returncode != 0:
            print(f"  [git] {' '.join(cmd)} → {r.stderr.strip()[:80]}")
            break
    else:
        print(f"  [git] Report pushed to GitHub")
