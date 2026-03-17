import { useState } from "react";
import { MeetingSummary } from "@/lib/api";

interface Props {
  summary: MeetingSummary;
  onDownloadMarkdown: () => void;
  onCopyJSON: () => void;
}

export function ExportButton({ summary, onDownloadMarkdown, onCopyJSON }: Props) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    onCopyJSON();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={onDownloadMarkdown}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors border border-gray-700"
      >
        ↓ Markdown
      </button>
      <button
        onClick={handleCopy}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm transition-colors border border-gray-700"
      >
        {copied ? "✓ Copied!" : "{ } Copy JSON"}
      </button>
    </div>
  );
}
