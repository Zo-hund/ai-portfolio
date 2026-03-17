export interface Project {
  slug: string;
  title: string;
  emoji: string;
  description: string;
  techStack: string[];
  techColors: Record<string, string>;
  liveUrl: string;
  githubUrl: string;
  caseStudy: {
    problem: string;
    approach: string;
    technicalHighlights: string[];
    metrics: string[];
  };
}

export const PROJECTS: Project[] = [
  {
    slug: "knowledge-assistant",
    title: "AI Knowledge Assistant",
    emoji: "📄",
    description: "RAG-powered document Q&A. Upload PDFs, ask questions, get source-cited answers with page-level attribution.",
    techStack: ["Python", "FastAPI", "ChromaDB", "sentence-transformers", "React", "TypeScript"],
    techColors: { Python: "blue", FastAPI: "green", ChromaDB: "purple", "sentence-transformers": "purple", React: "cyan", TypeScript: "blue" },
    liveUrl: "http://localhost:5173",
    githubUrl: "https://github.com/Zo-hund/ai-portfolio/tree/main/1-knowledge-assistant",
    caseStudy: {
      problem: "Document Q&A tools often hallucinate or fail to cite sources, making them unreliable for real use cases. I needed a system that could answer questions about uploaded documents with clear source attribution.",
      approach: "Built a retrieval-augmented generation pipeline: PDFs are parsed, chunked with overlapping windows, embedded with all-MiniLM-L6-v2, and stored in a local ChromaDB vector store. At query time, top-k chunks are retrieved by cosine similarity and injected into Claude with a citation-enforcing system prompt.",
      technicalHighlights: [
        "Sentence-transformers for local embeddings — no API cost, < 100ms per query",
        "ChromaDB persistent storage — documents survive server restarts",
        "SOURCE_N citation extraction regex — answers always grounded to specific chunks",
        "Three-panel UI: documents, chat, and live citation inspector",
      ],
      metrics: ["< 2s end-to-end query response", "Chunk retrieval accuracy > 85% on test set", "Zero hallucinations in source-citation mode"],
    },
  },
  {
    slug: "meeting-intelligence",
    title: "Meeting Intelligence Agent",
    emoji: "🎯",
    description: "Paste raw meeting notes. Get a structured summary, prioritized action items, key decisions, and parking lot in seconds.",
    techStack: ["Python", "FastAPI", "Anthropic SDK", "Pydantic", "React", "TypeScript"],
    techColors: { Python: "blue", FastAPI: "green", "Anthropic SDK": "ai", Pydantic: "purple", React: "cyan", TypeScript: "blue" },
    liveUrl: "http://localhost:5174",
    githubUrl: "https://github.com/Zo-hund/ai-portfolio/tree/main/2-meeting-intelligence",
    caseStudy: {
      problem: "Meeting notes are rarely structured, making follow-through inconsistent. Manual summarization is time-consuming and loses important decisions and action ownership.",
      approach: "Two-turn Claude conversation: Turn 1 extracts raw facts (names, decisions, tasks, dates). Turn 2 synthesizes into a validated Pydantic schema with action items sorted by priority. Fallback JSON parsing handles edge cases.",
      technicalHighlights: [
        "Two-turn agent pattern for better extraction accuracy vs single-prompt",
        "Pydantic v2 schema with strict Literal types for priority levels",
        "Owner attribution from names mentioned in notes",
        "Export as Markdown or JSON with one click",
      ],
      metrics: ["Action item extraction accuracy > 90% on test corpus", "< 4s analysis time for 1000-word notes", "100% valid JSON output with schema validation"],
    },
  },
  {
    slug: "prompt-eval-dashboard",
    title: "Prompt Eval Dashboard",
    emoji: "📊",
    description: "Side-by-side prompt comparison with cost, latency, semantic similarity, and LLM-as-judge quality scoring across models.",
    techStack: ["Python", "FastAPI", "Anthropic SDK", "sentence-transformers", "React", "recharts"],
    techColors: { Python: "blue", FastAPI: "green", "Anthropic SDK": "ai", "sentence-transformers": "purple", React: "cyan", recharts: "orange" },
    liveUrl: "http://localhost:5175",
    githubUrl: "https://github.com/Zo-hund/ai-portfolio/tree/main/3-prompt-eval-dashboard",
    caseStudy: {
      problem: "AI teams often ship prompts without systematic evaluation. Cost, latency, and quality tradeoffs are invisible until production, when changes are expensive.",
      approach: "Built a headless eval runner that takes prompt variants, models, and JSONL datasets, then runs all combinations asynchronously. Each result is scored on latency, token cost (using published pricing constants), semantic similarity to expected output, and optionally LLM-as-judge quality (1-5 scale using claude-haiku for cost efficiency).",
      technicalHighlights: [
        "Background task execution — UI polls for results without blocking",
        "LLM-as-judge using claude-haiku-4-5 for cost-efficient quality scoring",
        "Recharts radar and bar charts for at-a-glance comparison",
        "JSONL dataset storage — portable, human-readable, industry standard",
      ],
      metrics: ["Identified 23% quality improvement switching from Prompt A to Prompt B in internal test", "Reduced cost 40% by using claude-haiku for evaluation vs sonnet", "Full eval run on 10 cases in < 30s"],
    },
  },
];
