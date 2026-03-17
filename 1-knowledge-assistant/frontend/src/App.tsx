import { useState } from "react";
import { PDFUploader } from "@/components/PDFUploader";
import { ChatInterface } from "@/components/ChatInterface";
import { CitationCard } from "@/components/CitationCard";
import { TourOverlay, TourStep } from "@/components/TourOverlay";
import { useRAGChat } from "@/hooks/useRAGChat";
import { Citation } from "@/lib/api";

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to the AI Knowledge Assistant",
    context: "This is a RAG (Retrieval-Augmented Generation) pipeline: ChromaDB vector store + Claude as the reasoning layer.",
    problem: "LLMs hallucinate when asked about private documents they've never seen — they can't know what's in your files.",
    solution: "Documents are chunked, embedded with all-MiniLM-L6-v2, stored in ChromaDB, and retrieved by cosine similarity before Claude synthesizes a cited answer.",
  },
  {
    id: "upload",
    title: "Step 1 — Upload your document",
    targetSelector: "#pdf-upload-zone",
    context: "Your PDF becomes the AI's knowledge base — a private, queryable store only you control.",
    problem: "PDFs are opaque to AI: raw text must be extracted, split into overlapping chunks, and indexed into a vector store before any search is possible.",
    solution: "Drag in any PDF: PyPDF2 extracts text, it's split into 512-token chunks with 64-token overlap, embedded, and stored in ChromaDB ready for semantic search.",
  },
  {
    id: "chat",
    title: "Step 2 — Ask anything about your document",
    targetSelector: "#chat-input-form",
    context: "Natural language Q&A grounded entirely in your uploaded document — no hallucinations, only cited answers.",
    problem: "Keyword search misses semantic meaning. Generic ChatGPT answers lack citations and may fabricate details not in your document.",
    solution: "Your question is embedded, matched against chunks by cosine similarity, and Claude answers with inline [SOURCE_n] citations pointing to exact pages.",
  },
];

export default function App() {
  const { messages, documents, uploading, querying, uploadError, queryError, upload, ask } = useRAGChat();
  const [activeCitations, setActiveCitations] = useState<Citation[]>([]);
  const [tourDone, setTourDone] = useState(false);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      <TourOverlay steps={TOUR_STEPS} storageKey="tour_ka" onDone={() => setTourDone(true)} />

      <header className="border-b border-gray-800 px-6 py-4 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">AI Knowledge Assistant</h1>
            <p className="text-xs text-gray-500">RAG-powered document Q&A with source citations</p>
          </div>
          <div className="flex items-center gap-3">
            {tourDone && (
              <button
                onClick={() => { sessionStorage.removeItem("tour_ka"); window.location.reload(); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full transition-colors"
              >
                ? Tour
              </button>
            )}
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            <span className="text-xs text-gray-500">ChromaDB · all-MiniLM-L6-v2</span>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-6 grid grid-cols-1 lg:grid-cols-[280px_1fr_260px] gap-6 min-h-0" style={{ height: "calc(100vh - 65px)" }}>
        {/* Left: PDF Upload */}
        <div id="pdf-upload-zone" className="bg-gray-900 rounded-xl border border-gray-800 p-4 overflow-y-auto">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">Documents</h2>
          <PDFUploader
            onUpload={upload}
            uploading={uploading}
            documents={documents}
            error={uploadError}
          />
        </div>

        {/* Center: Chat */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 flex flex-col min-h-0">
          <h2 className="text-sm font-semibold text-gray-300 mb-4 flex-shrink-0">Chat</h2>
          <div className="flex-1 min-h-0">
            <ChatInterface
              messages={messages}
              querying={querying}
              error={queryError}
              onAsk={ask}
              hasDocuments={documents.length > 0}
              onCitationFocus={(c) => setActiveCitations(c ?? [])}
              inputId="chat-input-form"
            />
          </div>
        </div>

        {/* Right: Citations */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 overflow-y-auto">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">Sources</h2>
          {activeCitations.length > 0 ? (
            <CitationCard citations={activeCitations} />
          ) : (
            <p className="text-xs text-gray-600 italic">Click an assistant message to view its sources</p>
          )}
        </div>
      </div>
    </div>
  );
}
