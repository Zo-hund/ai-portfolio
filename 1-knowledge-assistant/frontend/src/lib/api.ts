const BASE_URL = "http://localhost:8011";

export interface Citation {
  chunk_id: string;
  text: string;
  page_num: number | null;
  score: number;
}

export interface QueryResponse {
  answer: string;
  citations: Citation[];
}

export interface UploadResponse {
  doc_id: string;
  filename: string;
  page_count: number;
  chunk_count: number;
}

export async function uploadPDF(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Upload failed ${res.status}`);
  }
  return res.json();
}

export async function queryDocuments(question: string, nResults = 5): Promise<QueryResponse> {
  const res = await fetch(`${BASE_URL}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, n_results: nResults }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Query failed ${res.status}`);
  }
  return res.json();
}

export async function getDocuments(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/documents`);
  const data = await res.json();
  return data.documents || [];
}
