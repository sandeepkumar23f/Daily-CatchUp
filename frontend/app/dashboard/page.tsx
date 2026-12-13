"use client";

import Link from "next/link";
import axios from "axios";
import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import API from "@/lib/axios";
import type { ApiResponse, NewsSummaryData, SummaryMode } from "@/types";

interface SavedBriefing {
  id: string;
  topic: string;
  mode: SummaryMode;
  data: NewsSummaryData;
  createdAt: string;
}

const HISTORY_KEY = "daily-catchup:briefings";
const HISTORY_EVENT = "daily-catchup:history-changed";
const MODES: SummaryMode[] = ["brief", "standard", "detailed"];
let fallbackHistorySnapshot = "[]";

function subscribeToHistory(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot() {
  try {
    fallbackHistorySnapshot = window.localStorage.getItem(HISTORY_KEY) ?? "[]";
  } catch {
    // The in-memory snapshot is used if browser storage is unavailable.
  }
  return fallbackHistorySnapshot;
}

function parseHistory(snapshot: string): SavedBriefing[] {
  try {
    const value: unknown = JSON.parse(snapshot);
    if (!Array.isArray(value)) return [];
    return value.flatMap((item): SavedBriefing[] => {
      if (!item || typeof item !== "object") return [];
      const candidate = item as Record<string, unknown>;
      const data = candidate.data as NewsSummaryData | undefined;
      if (
        typeof candidate.id !== "string" ||
        typeof candidate.topic !== "string" ||
        typeof candidate.createdAt !== "string" ||
        typeof candidate.mode !== "string" ||
        !MODES.includes(candidate.mode as SummaryMode) ||
        !data ||
        typeof data.title !== "string" ||
        typeof data.executiveSummary !== "string" ||
        !Array.isArray(data.bulletPoints)
      ) {
        return [];
      }
      return [{
        id: candidate.id,
        topic: candidate.topic,
        mode: candidate.mode as SummaryMode,
        data,
        createdAt: candidate.createdAt,
      }];
    }).slice(0, 6);
  } catch {
    return [];
  }
}

function getSafeSourceUrl(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState<SummaryMode>("standard");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [current, setCurrent] = useState<SavedBriefing | null>(null);
  const historySnapshot = useSyncExternalStore(
    subscribeToHistory,
    getHistorySnapshot,
    () => "[]",
  );
  const history = useMemo(() => parseHistory(historySnapshot), [historySnapshot]);

  function persistHistory(nextHistory: SavedBriefing[]) {
    try {
      const snapshot = JSON.stringify(nextHistory);
      window.localStorage.setItem(HISTORY_KEY, snapshot);
      fallbackHistorySnapshot = snapshot;
    } catch {
      setNotice("The briefing is ready, but this browser could not save it.");
    }
    window.dispatchEvent(new Event(HISTORY_EVENT));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchTopic = topic.trim();
    if (searchTopic.length < 2) {
      setError("Enter at least two characters.");
      return;
    }

    setError("");
    setNotice("");
    setIsLoading(true);
    try {
      const response = await API.post<ApiResponse<NewsSummaryData>>("/news/summarize", {
        topic: searchTopic,
        mode,
      });
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.message || "Could not create a briefing.");
      }

      const briefing: SavedBriefing = {
        id: globalThis.crypto.randomUUID(),
        topic: searchTopic,
        mode,
        data: response.data.data,
        createdAt: new Date().toISOString(),
      };
      setCurrent(briefing);
      persistHistory([
        briefing,
        ...history.filter((item) => item.topic.toLowerCase() !== searchTopic.toLowerCase()),
      ].slice(0, 6));
    } catch (requestError) {
      if (axios.isAxiosError<{ message?: string }>(requestError)) {
        setError(requestError.response?.data?.message || "Could not reach the news service.");
      } else {
        setError(requestError instanceof Error ? requestError.message : "Could not create a briefing.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  function clearHistory() {
    persistHistory([]);
    setCurrent(null);
    setNotice("Saved briefings cleared.");
  }

  return (
    <main className="workspace">
      <header className="workspace-header">
        <Link className="brand" href="/">Daily CatchUp</Link>
        <nav aria-label="Workspace navigation">
          <Link href="/">Home</Link>
          <Link href="/login">Log in</Link>
        </nav>
      </header>

      <div className="workspace-content">
        <h1>News briefing</h1>

        <form className="briefing-form" onSubmit={handleSubmit}>
          <label htmlFor="topic">Topic</label>
          <input
            id="topic"
            maxLength={180}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Artificial intelligence"
            value={topic}
          />

          <fieldset>
            <legend>Detail</legend>
            {MODES.map((option) => (
              <label className="mode-option" key={option}>
                <input
                  checked={mode === option}
                  name="mode"
                  onChange={() => setMode(option)}
                  type="radio"
                  value={option}
                />
                {option}
              </label>
            ))}
          </fieldset>

          {error && <p className="dashboard-error" role="alert">{error}</p>}
          {notice && <p className="dashboard-notice" role="status">{notice}</p>}
          <button className="button" disabled={isLoading} type="submit">
            {isLoading ? "Creating briefing..." : "Create briefing"}
          </button>
        </form>

        {history.length > 0 && (
          <aside className="history">
            <div className="history-heading">
              <h2>Recent briefings</h2>
              <button onClick={clearHistory} type="button">Clear</button>
            </div>
            <div className="history-list">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrent(item);
                    setTopic(item.topic);
                    setMode(item.mode);
                  }}
                  type="button"
                >
                  {item.topic}
                </button>
              ))}
            </div>
          </aside>
        )}

        {isLoading && <p role="status">Creating briefing...</p>}

        {current && !isLoading && (
          <article className="result-card">
            <h2>{current.data.title}</h2>
            <p>{current.data.executiveSummary}</p>
            {current.data.bulletPoints.length > 0 && (
              <ul>
                {current.data.bulletPoints.map((point) => <li key={point}>{point}</li>)}
              </ul>
            )}
            {current.data.sources && current.data.sources.length > 0 && (
              <div className="sources">
                <h3>Sources</h3>
                {current.data.sources.map((source, index) => {
                  const url = getSafeSourceUrl(source.url);
                  return url ? (
                    <a href={url} key={`${source.url}-${index}`} rel="noopener noreferrer" target="_blank">
                      {source.title || "Original source"}
                    </a>
                  ) : null;
                })}
              </div>
            )}
          </article>
        )}
      </div>
    </main>
  );
}
