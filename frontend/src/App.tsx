import { useState, useRef, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";

const BOOT_LINES = [
  { text: "TerminalAI v1.0.0 — Linux & Bash Assistant", color: "#3fb950" },
  { text: "Initializing knowledge base... done", color: "#8b949e" },
  { text: "Type a question or try: help, clear, history", color: "#8b949e" },
  { text: "─".repeat(52), color: "#30363d" },
];

const SUGGESTIONS = [
  "why is chmod 777 dangerous?",
  "how do I find large files?",
  "explain > vs >>",
  "how do I kill a process?",
  "what does 2>&1 mean?",
];

interface Entry {
  type: "command" | "output";
  text?: string;
  content?: string;
  isError?: boolean;
}

function formatOutput(text: string) {
  return text.split("\n").map((line, i) => {
    const hasTick = /`[^`]+`/.test(line);
    const isError = line.toLowerCase().includes("bash: command not found");

    if (hasTick) {
      const parts = line.split(/(`[^`]+`)/g);
      return (
        <div key={i} style={{ color: "#8b949e", lineHeight: "1.8" }}>
          {parts.map((part, j) =>
            part.startsWith("`") && part.endsWith("`") ? (
              <span key={j} style={{ color: "#58a6ff", fontWeight: 500 }}>
                {part.slice(1, -1)}
              </span>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
        </div>
      );
    }

    return (
      <div key={i} style={{ color: isError ? "#f85149" : "#8b949e", lineHeight: "1.8" }}>
        {line || "\u00A0"}
      </div>
    );
  });
}

function LoadingDots() {
  const [dots, setDots] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setDots((d) => (d + 1) % 4), 400);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={{ letterSpacing: "2px" }}>
      {"processing" + ".".repeat(dots)}
    </span>
  );
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries, loading]);

  async function handleSubmit(commandText?: string) {
    const cmd = (commandText || input).trim();
    if (!cmd || loading) return;

    setInput("");
    setHistoryIndex(-1);
    setShowSuggestions(false);

    // Local commands — no API call needed
    if (cmd === "clear") {
      setEntries([]);
      return;
    }

    if (cmd === "history") {
      setEntries((prev) => [
        ...prev,
        { type: "command", text: cmd },
        {
          type: "output",
          content: history.length
            ? history.map((h, i) => `  ${i + 1}  ${h}`).join("\n")
            : "  No history yet.",
        },
      ]);
      return;
    }

    if (cmd === "help") {
      setEntries((prev) => [
        ...prev,
        { type: "command", text: cmd },
        {
          type: "output",
          content: `Available commands:\n  clear      Clear the terminal\n  history    Show command history\n  help       Show this help\n\nOr ask anything about Linux, bash, and DevOps.`,
        },
      ]);
      setHistory((prev) => [cmd, ...prev].slice(0, 50));
      return;
    }

    setHistory((prev) => [cmd, ...prev].slice(0, 50));
    setEntries((prev) => [...prev, { type: "command", text: cmd }]);
    setLoading(true);

    try {
      const res = await axios.post(`${BACKEND_URL}/api/chat`, {
        message: cmd,
      });
      setEntries((prev) => [
        ...prev,
        { type: "output", content: res.data.reply },
      ]);
    } catch (err) {
      setEntries((prev) => [
        ...prev,
        {
          type: "output",
          content:
            "bash: connection error — make sure backend is running on port 3001",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIndex = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(newIndex);
      setInput(history[newIndex] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const newIndex = Math.max(historyIndex - 1, -1);
      setHistoryIndex(newIndex);
      setInput(newIndex === -1 ? "" : history[newIndex]);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  }

  const mono = "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0d1117",
        padding: "24px",
        fontFamily: mono,
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
        rel="stylesheet"
      />

      <div
        style={{
          width: "100%",
          maxWidth: "860px",
          background: "#0d1117",
          border: "1px solid #30363d",
          borderRadius: "12px",
          overflow: "hidden",
          boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
        }}
      >
        {/* Title bar */}
        <div
          style={{
            background: "#161b22",
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            borderBottom: "1px solid #30363d",
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f57" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#febc2e" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28c840" }} />
          <span
            style={{
              color: "#8b949e",
              fontSize: "13px",
              marginLeft: "auto",
              marginRight: "auto",
              letterSpacing: "0.02em",
            }}
          >
            bash — TerminalAI v1.0.0
          </span>
        </div>

        {/* Terminal body */}
        <div
          onClick={() => inputRef.current?.focus()}
          style={{
            padding: "20px 24px",
            minHeight: "520px",
            maxHeight: "75vh",
            overflowY: "auto",
            cursor: "text",
            fontSize: "13.5px",
            lineHeight: "1.8",
          }}
        >
          {/* Boot lines */}
          {BOOT_LINES.map((line, i) => (
            <div
              key={i}
              style={{
                color: line.color,
                marginBottom: i === BOOT_LINES.length - 1 ? "16px" : "0",
              }}
            >
              {line.text}
            </div>
          ))}

          {/* Suggestion chips */}
          {showSuggestions && (
            <div style={{ marginBottom: "20px" }}>
              <div style={{ color: "#3fb950", marginBottom: "10px", fontSize: "12px" }}>
                Try asking:
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSubmit(s);
                    }}
                    style={{
                      background: "transparent",
                      border: "1px solid #30363d",
                      borderRadius: "6px",
                      color: "#58a6ff",
                      fontSize: "12px",
                      padding: "4px 10px",
                      cursor: "pointer",
                      fontFamily: mono,
                      transition: "border-color 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      ((e.target as HTMLButtonElement).style.borderColor = "#58a6ff")
                    }
                    onMouseLeave={(e) =>
                      ((e.target as HTMLButtonElement).style.borderColor = "#30363d")
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Entries */}
          {entries.map((entry, i) => (
            <div key={i} style={{ marginBottom: "12px" }}>
              {entry.type === "command" && (
                <div style={{ display: "flex", gap: "8px" }}>
                  <span style={{ color: "#3fb950", whiteSpace: "nowrap" }}>
                    user@terminalai:~$
                  </span>
                  <span style={{ color: "#e6edf3" }}>{entry.text}</span>
                </div>
              )}
              {entry.type === "output" && (
                <div
                  style={{
                    paddingLeft: "20px",
                    borderLeft: "2px solid #21262d",
                    marginTop: "4px",
                  }}
                >
                  {entry.isError ? (
                    <div style={{ color: "#f85149" }}>{entry.content}</div>
                  ) : (
                    formatOutput(entry.content || "")
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Loading indicator */}
          {loading && (
            <div style={{ marginBottom: "12px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <span style={{ color: "#3fb950" }}>user@terminalai:~$</span>
                <span style={{ color: "#8b949e" }}>
                  <LoadingDots />
                </span>
              </div>
            </div>
          )}

          {/* Input line */}
          {!loading && (
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ color: "#3fb950", whiteSpace: "nowrap" }}>
                user@terminalai:~$
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                autoComplete="off"
                spellCheck={false}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#e6edf3",
                  fontFamily: mono,
                  fontSize: "13.5px",
                  caretColor: "#3fb950",
                }}
              />
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Footer */}
        <div
          style={{
            background: "#161b22",
            borderTop: "1px solid #30363d",
            padding: "8px 18px",
            display: "flex",
            gap: "24px",
            fontSize: "11px",
            color: "#484f58",
          }}
        >
          <span><span style={{ color: "#3fb950" }}>↑↓</span> history</span>
          <span><span style={{ color: "#3fb950" }}>Enter</span> send</span>
          <span><span style={{ color: "#3fb950" }}>Ctrl+L</span> clear</span>
          <span><span style={{ color: "#3fb950" }}>clear</span> wipe screen</span>
          <span style={{ marginLeft: "auto", color: "#3fb950" }}>
            Linux & Bash only
          </span>
        </div>
      </div>
    </div>
  );
}