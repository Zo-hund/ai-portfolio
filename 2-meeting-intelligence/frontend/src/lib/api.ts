const BASE_URL = "http://localhost:8012";

export interface ActionItem {
  task: string;
  owner: string;
  due_date: string | null;
  priority: "high" | "medium" | "low";
}

export interface MeetingSummary {
  title: string;
  date: string | null;
  attendees: string[];
  executive_summary: string;
  key_decisions: string[];
  action_items: ActionItem[];
  next_steps: string[];
  parking_lot: string[];
}

export async function analyzeMeeting(notes: string): Promise<MeetingSummary> {
  const res = await fetch(`${BASE_URL}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ notes }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Server error ${res.status}`);
  }
  return res.json();
}

export async function exportMarkdown(summary: MeetingSummary): Promise<string> {
  const res = await fetch(`${BASE_URL}/export/markdown`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ summary }),
  });
  if (!res.ok) throw new Error("Export failed");
  return res.text();
}
