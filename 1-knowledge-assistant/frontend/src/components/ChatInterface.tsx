import { useState, useRef, useEffect } from "react";
import { Message } from "@/hooks/useRAGChat";

interface Props {
  messages: Message[];
  querying: boolean;
  error: string | null;
  onAsk: (question: string) => void;
  hasDocuments: boolean;
  onCitationFocus: (citations: Message["citations"]) => void;
  inputId?: string;
}

export function ChatInterface({ messages, querying, error, onAsk, hasDocuments, onCitationFocus, inputId }: Props) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, querying]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim() && !querying) {
      onAsk(input.trim());
      setInput("");
    }
  }

  const formatAnswer = (text: string) =>
    text.replace(/\[SOURCE_(\d+)\]/g, '<span class="text-indigo-400 font-mono text-xs">[SOURCE_$1]</span>');

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 min-h-0">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">💬</div>
            <p className="text-sm text-gray-400">
              {hasDocuments ? "Ask a question about your documents" : "Upload a PDF to get started"}
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm cursor-pointer ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-800 text-gray-200 border border-gray-700 hover:border-indigo-500/50"
              }`}
              onClick={() => msg.citations && onCitationFocus(msg.citations)}
            >
              {msg.role === "assistant" ? (
                <p
                  className="leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatAnswer(msg.content) }}
                />
              ) : (
                <p>{msg.content}</p>
              )}
              {msg.citations && msg.citations.length > 0 && (
                <p className="text-xs text-indigo-300 mt-2">
                  {msg.citations.length} source{msg.citations.length > 1 ? "s" : ""} cited →
                </p>
              )}
            </div>
          </div>
        ))}
        {querying && (
          <div className="flex justify-start">
            <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form id={inputId} onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={hasDocuments ? "Ask about your documents..." : "Upload a PDF first"}
          disabled={!hasDocuments || querying}
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || !hasDocuments || querying}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm transition-colors"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
