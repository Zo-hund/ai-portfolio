import { useState } from "react";
import { analyzeMeeting, exportMarkdown, MeetingSummary } from "@/lib/api";

export function useMeetingAnalysis() {
  const [summary, setSummary] = useState<MeetingSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function analyze(notes: string) {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeMeeting(notes);
      setSummary(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  async function downloadMarkdown() {
    if (!summary) return;
    const md = await exportMarkdown(summary);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${summary.title.replace(/\s+/g, "-").toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copyJSON() {
    if (!summary) return;
    navigator.clipboard.writeText(JSON.stringify(summary, null, 2));
  }

  function reset() {
    setSummary(null);
    setError(null);
  }

  return { summary, loading, error, analyze, downloadMarkdown, copyJSON, reset };
}
