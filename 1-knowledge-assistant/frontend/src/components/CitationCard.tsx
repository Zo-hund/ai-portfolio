import { Citation } from "@/lib/api";

interface Props {
  citations: Citation[];
}

export function CitationCard({ citations }: Props) {
  if (!citations.length) return null;

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sources ({citations.length})</p>
      {citations.map((c, i) => (
        <div key={c.chunk_id} className="p-3 rounded-lg bg-gray-800 border border-gray-700 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-indigo-400">[SOURCE_{i + 1}]</span>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              {c.page_num && <span>p.{c.page_num}</span>}
              <span className="text-green-400">{Math.round(c.score * 100)}% match</span>
            </div>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{c.text}</p>
        </div>
      ))}
    </div>
  );
}
