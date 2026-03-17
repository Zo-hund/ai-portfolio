import { useState } from "react";
import { uploadPDF, queryDocuments, getDocuments, UploadResponse, QueryResponse } from "@/lib/api";

export interface Message {
  role: "user" | "assistant";
  content: string;
  citations?: QueryResponse["citations"];
}

export function useRAGChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<UploadResponse[]>([]);
  const [uploading, setUploading] = useState(false);
  const [querying, setQuerying] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadPDF(file);
      setDocuments((prev) => [...prev, result]);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function ask(question: string) {
    if (!question.trim()) return;
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setQuerying(true);
    setQueryError(null);
    try {
      const result = await queryDocuments(question);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.answer, citations: result.citations },
      ]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Query failed";
      setQueryError(msg);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${msg}` },
      ]);
    } finally {
      setQuerying(false);
    }
  }

  return { messages, documents, uploading, querying, uploadError, queryError, upload, ask };
}
