import { useRef, useState } from "react";
import { UploadResponse } from "@/lib/api";

interface Props {
  onUpload: (file: File) => void;
  uploading: boolean;
  documents: UploadResponse[];
  error: string | null;
}

export function PDFUploader({ onUpload, uploading, documents, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === "application/pdf") onUpload(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onUpload(file);
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragging ? "border-indigo-400 bg-indigo-500/10" : "border-gray-700 hover:border-gray-600"
        }`}
      >
        <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleChange} />
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <svg className="animate-spin h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-sm text-gray-400">Processing PDF...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-2xl">📄</div>
            <p className="text-sm text-gray-300 font-medium">Drop PDF here or click to upload</p>
            <p className="text-xs text-gray-500">Text will be indexed for semantic search</p>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded p-2">{error}</p>
      )}

      {documents.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Indexed Documents</p>
          {documents.map((doc) => (
            <div key={doc.doc_id} className="flex items-center justify-between p-3 rounded-lg bg-gray-800 border border-gray-700">
              <div>
                <p className="text-sm text-gray-200 font-medium truncate max-w-40">{doc.filename}</p>
                <p className="text-xs text-gray-500">{doc.page_count} pages · {doc.chunk_count} chunks</p>
              </div>
              <span className="text-xs text-green-400">✓ Ready</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
