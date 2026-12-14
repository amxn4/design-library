"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Search,
  SlidersHorizontal,
  FileText,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RefreshCw,
  ArrowUpDown,
  Sparkles,
  Database,
  Clock3,
  Hash,
  RotateCcw,
  Eye,
  EyeOff,
} from "lucide-react";

type Chunk = {
  id: string;
  title: string;
  source: string;
  content: string;
  similarity: number;
  rerankScore: number;
  tokens: number;
  category: string;
};

const INITIAL_CHUNKS: Chunk[] = [
  {
    id: "chunk-01",
    title: "Introduction to Retrieval-Augmented Generation",
    source: "rag_fundamentals.pdf · Page 4",
    content:
      "Retrieval-Augmented Generation (RAG) combines information retrieval with text generation. The system retrieves relevant documents from an external knowledge source and provides them as context to a language model.",
    similarity: 0.96,
    rerankScore: 0.98,
    tokens: 86,
    category: "Fundamentals",
  },
  {
    id: "chunk-02",
    title: "How Vector Search Works",
    source: "vector_search_guide.pdf · Page 12",
    content:
      "Vector search converts text into numerical embeddings. Similarity metrics such as cosine similarity are used to identify semantically related vectors in the embedding space.",
    similarity: 0.91,
    rerankScore: 0.94,
    tokens: 72,
    category: "Retrieval",
  },
  {
    id: "chunk-03",
    title: "Context Construction and Prompting",
    source: "llm_architecture.md · Section 3",
    content:
      "After retrieving relevant passages, the application combines the selected chunks with system instructions and the user's question to construct the final prompt sent to the language model.",
    similarity: 0.84,
    rerankScore: 0.89,
    tokens: 79,
    category: "Generation",
  },
  {
    id: "chunk-04",
    title: "Database Indexing Strategies",
    source: "database_design.pdf · Page 21",
    content:
      "Database indexing improves query performance by creating efficient data structures that allow the system to locate stored records without scanning every entry.",
    similarity: 0.69,
    rerankScore: 0.43,
    tokens: 68,
    category: "Database",
  },
  {
    id: "chunk-05",
    title: "Model Training and Fine-tuning",
    source: "model_training_notes.pdf · Page 8",
    content:
      "Fine-tuning adapts a pretrained language model using additional training examples. Training data, learning rate, and evaluation methodology influence the final model behavior.",
    similarity: 0.62,
    rerankScore: 0.31,
    tokens: 75,
    category: "Model Training",
  },
  {
    id: "chunk-06",
    title: "Distributed System Architecture",
    source: "system_design.pdf · Page 15",
    content:
      "Distributed applications use multiple independent services to process requests. Service communication, fault tolerance, and load balancing are important architectural considerations.",
    similarity: 0.48,
    rerankScore: 0.18,
    tokens: 81,
    category: "Architecture",
  },
];

const DEMO_QUERIES = [
  "How does RAG retrieve relevant information?",
  "What is vector similarity search?",
  "How is context passed to an LLM?",
];

function getScoreColor(score: number) {
  if (score >= 0.8) return "text-emerald-600";
  if (score >= 0.6) return "text-amber-600";
  return "text-rose-600";
}

function getScoreBarColor(score: number) {
  if (score >= 0.8) return "bg-emerald-500";
  if (score >= 0.6) return "bg-amber-500";
  return "bg-rose-500";
}

function StatusBadge({ score }: { score: number }) {
  if (score >= 0.8) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Relevant
      </span>
    );
  }

  if (score >= 0.6) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
        <AlertCircle className="h-3.5 w-3.5" />
        Partial match
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">
      <XCircle className="h-3.5 w-3.5" />
      Low relevance
    </span>
  );
}

function Metric({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] text-slate-500">
          {label}
        </span>
        <span className="text-slate-400">{icon}</span>
      </div>

      <p className="mt-2 text-xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 truncate text-[10px] text-slate-400">
        {detail}
      </p>
    </div>
  );
}

export function Component() {
  const [query, setQuery] = useState(DEMO_QUERIES[0]);
  const [topK, setTopK] = useState(5);
  const [threshold, setThreshold] = useState(0.5);
  const [reranking, setReranking] = useState(true);
  const [expanded, setExpanded] = useState<string[]>(["chunk-01"]);
  const [showOnlyRelevant, setShowOnlyRelevant] = useState(false);

  const results = useMemo(() => {
    return [...INITIAL_CHUNKS]
      .sort((a, b) => {
        const scoreA = reranking ? a.rerankScore : a.similarity;
        const scoreB = reranking ? b.rerankScore : b.similarity;

        return scoreB - scoreA;
      })
      .slice(0, topK);
  }, [topK, reranking]);

  const relevantCount = results.filter((chunk) => {
    const score = reranking ? chunk.rerankScore : chunk.similarity;
    return score >= threshold;
  }).length;

  const visibleResults = results.filter((chunk) => {
    const score = reranking ? chunk.rerankScore : chunk.similarity;

    return !showOnlyRelevant || score >= threshold;
  });

  const totalTokens = visibleResults.reduce(
    (sum, chunk) => sum + chunk.tokens,
    0
  );

  const toggleExpanded = (id: string) => {
    setExpanded((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const reset = () => {
    setQuery(DEMO_QUERIES[0]);
    setTopK(5);
    setThreshold(0.5);
    setReranking(true);
    setExpanded(["chunk-01"]);
    setShowOnlyRelevant(false);
  };

  const runSearch = () => {
    setExpanded([]);
    setShowOnlyRelevant(false);
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-slate-900 shadow-sm">

      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Database className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                RAG Retrieval Debugger
              </h2>
              <p className="text-sm text-slate-500">
                Inspect, score and debug retrieved context
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Demo environment
          </span>
        </div>
      </header>

      {/* QUERY INPUT */}
      <section className="space-y-4 border-b border-slate-200 bg-white px-5 py-5 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="rag-query"
            className="text-sm font-semibold text-slate-800"
          >
            User query
          </label>

          <span className="text-xs text-slate-400">
            Sample dataset
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              id="rag-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") runSearch();
              }}
              placeholder="Ask a question about your knowledge base..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          <button
            type="button"
            onClick={runSearch}
            disabled={!query.trim()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Search className="h-4 w-4" />
            Run retrieval
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-slate-400">
            Try:
          </span>

          {DEMO_QUERIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {/* METRICS */}
      <section className="grid grid-cols-2 gap-3 border-b border-slate-200 px-5 py-5 sm:grid-cols-4 sm:px-7">
        <Metric
          label="Retrieved chunks"
          value={String(results.length)}
          detail="Documents returned"
          icon={<FileText className="h-4 w-4" />}
        />

        <Metric
          label="Relevant chunks"
          value={`${relevantCount}/${results.length}`}
          detail="Above threshold"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />

        <Metric
          label="Context tokens"
          value={totalTokens.toLocaleString()}
          detail="Visible results"
          icon={<Hash className="h-4 w-4" />}
        />

        <Metric
          label="Retrieval time"
          value="128 ms"
          detail="Illustrative demo"
          icon={<Clock3 className="h-4 w-4" />}
        />
      </section>

      {/* MAIN CONTENT */}
      <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_280px]">

        {/* RESULTS */}
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">
                Retrieved documents
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Inspect individual chunks and their relevance scores.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowOnlyRelevant((value) => !value)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                showOnlyRelevant
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {showOnlyRelevant ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}

              {showOnlyRelevant ? "Show all" : "Relevant only"}
            </button>
          </div>

          {visibleResults.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Search className="mx-auto h-7 w-7 text-slate-300" />

              <p className="mt-3 text-sm font-medium text-slate-700">
                No matching chunks
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Try lowering the relevance threshold.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleResults.map((chunk, index) => {
                const score = reranking
                  ? chunk.rerankScore
                  : chunk.similarity;

                const isExpanded = expanded.includes(chunk.id);

                return (
                  <article
                    key={chunk.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-indigo-200"
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpanded(chunk.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full flex-col gap-3 p-4 text-left sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                          {index + 1}
                        </div>

                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-semibold text-slate-800">
                            {chunk.title}
                          </h4>

                          <p className="mt-1 truncate text-xs text-slate-400">
                            {chunk.source}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 pl-11 sm:pl-0">
                        <div className="text-right">
                          <p
                            className={`text-sm font-bold tabular-nums ${getScoreColor(score)}`}
                          >
                            {(score * 100).toFixed(0)}%
                          </p>

                          <p className="text-[10px] text-slate-400">
                            {reranking ? "Rerank score" : "Similarity"}
                          </p>
                        </div>

                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    <div className="px-4 pb-3">
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${getScoreBarColor(score)}`}
                          style={{ width: `${score * 100}%` }}
                        />
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge score={score} />

                          <span className="rounded-md bg-white px-2 py-1 text-[11px] text-slate-500 ring-1 ring-slate-200">
                            {chunk.category}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-slate-600">
                          {chunk.content}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-3 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <Hash className="h-3.5 w-3.5" />
                            {chunk.tokens} tokens
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <FileText className="h-3.5 w-3.5" />
                            {chunk.id}
                          </span>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3.5 text-xs leading-5 text-blue-800">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />

            <p>
              <strong>Debugging tip:</strong> A high similarity score does
              not guarantee that a chunk contains the answer. Inspect
              retrieved text before passing it to your LLM.
            </p>
          </div>
        </section>

        {/* SETTINGS SIDEBAR */}
        <aside className="h-fit space-y-5 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
              Retrieval settings
            </h3>

            <button
              type="button"
              onClick={reset}
              title="Reset settings"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* TOP K */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="top-k"
                className="text-xs font-medium text-slate-700"
              >
                Top-K results
              </label>

              <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
                {topK}
              </span>
            </div>

            <input
              id="top-k"
              type="range"
              min="1"
              max="6"
              value={topK}
              onChange={(event) => setTopK(Number(event.target.value))}
              className="w-full accent-indigo-600"
            />

            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>1 result</span>
              <span>6 results</span>
            </div>
          </div>

          {/* THRESHOLD */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="threshold"
                className="text-xs font-medium text-slate-700"
              >
                Relevance threshold
              </label>

              <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
                {threshold.toFixed(2)}
              </span>
            </div>

            <input
              id="threshold"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={threshold}
              onChange={(event) =>
                setThreshold(Number(event.target.value))
              }
              className="w-full accent-indigo-600"
            />

            <div className="mt-1 flex justify-between text-[10px] text-slate-400">
              <span>0.10</span>
              <span>1.00</span>
            </div>
          </div>

          {/* RERANKING */}
          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-700">
                  Enable reranking
                </p>

                <p className="mt-1 text-[11px] text-slate-400">
                  Use reranked demo scores
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={reranking}
                onClick={() => setReranking((value) => !value)}
                className={`relative h-6 w-11 rounded-full transition ${
                  reranking ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                    reranking ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* RANKING METHOD */}
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Ranking method
              </span>

              <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            </div>

            <p className="mt-1 text-sm font-semibold text-slate-800">
              {reranking ? "Reranked score" : "Vector similarity"}
            </p>

            <p className="mt-1 text-[11px] leading-4 text-slate-400">
              {reranking
                ? "Results sorted using illustrative reranker scores."
                : "Results sorted using illustrative similarity scores."}
            </p>
          </div>

          {/* FILTER */}
          <button
            type="button"
            onClick={() => setShowOnlyRelevant((value) => !value)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />

            {showOnlyRelevant
              ? "Show every result"
              : "Filter relevant results"}
          </button>``
        </aside>
      </div>

      {/* FOOTER */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
        <p className="text-[11px] text-slate-400">
          Interactive demo · Uses illustrative sample data
        </p>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-600"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset playground
        </button>
      </footer>
    </div>
  );
}