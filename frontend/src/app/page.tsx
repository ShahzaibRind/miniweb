"use client";

import { useState, useRef } from "react";

interface Site {
  address: string;
  title: string;
  html: string;
  author: string;
}

interface HistoryEntry {
  address: string;
  site: Site | null;
  error: string;
}

export default function Home() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [address, setAddress] = useState("");
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Load a website and optionally add it to browser history.
  const navigate = async (targetAddress: string, addToHistory = true) => {
    const cleanAddress = targetAddress.trim().toLowerCase();

    if (!cleanAddress) return;

    setLoading(true);
    setError("");
    setSite(null);
    setAddress(cleanAddress);

    let newEntry: HistoryEntry;

    try {
      const response = await fetch(
        `http://localhost:4000/api/sites/${encodeURIComponent(cleanAddress)}`,
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("This website does not exist.");
        }

        throw new Error("Unable to load this website.");
      }

      const data: Site = await response.json();

      if (!data || !data.html) {
        throw new Error("Invalid website response.");
      }

      newEntry = {
        address: cleanAddress,
        site: data,
        error: "",
      };

      setSite(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      newEntry = {
        address: cleanAddress,
        site: null,
        error: message,
      };

      setError(message);
    } finally {
      setLoading(false);
    }

    if (addToHistory) {
      setHistory((previousHistory) => {
        const updatedHistory = [
          ...previousHistory.slice(0, historyIndex + 1),
          newEntry,
        ];

        setHistoryIndex(updatedHistory.length - 1);

        return updatedHistory;
      });
    }
  };

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(address);
  };

  // Go to previous page.
  const handleBack = () => {
    if (historyIndex <= 0) return;

    const newIndex = historyIndex - 1;
    const entry = history[newIndex];

    setHistoryIndex(newIndex);
    setAddress(entry.address);
    setSite(entry.site);
    setError(entry.error);
  };

  // Go to next page.
  const handleForward = () => {
    if (historyIndex >= history.length - 1) return;

    const newIndex = historyIndex + 1;
    const entry = history[newIndex];

    setHistoryIndex(newIndex);
    setAddress(entry.address);
    setSite(entry.site);
    setError(entry.error);
  };

  // Reload current page without adding a history entry.
  const handleReload = () => {
    if (historyIndex >= 0) {
      navigate(history[historyIndex].address, false);
    }
  };

  const handleIframeLoad = () => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!doc) return;
    doc.addEventListener("click", (event) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");

      if (!href) return;
      event.preventDefault();

      try {
        const url = new URL(href, "https://miniweb.local");

        let targetAddress = "";
        if (url.hostname.endsWith(".zz")) {
          targetAddress = url.hostname;
        } else if (url.hostname === "miniweb.local") {
          targetAddress = url.pathname.replace(/^\/+/, "");
        }
        if (/^[a-z0-9-]+\.zz$/i.test(targetAddress)) {
          navigate(targetAddress);
        }
      } catch {
        console.log("Invalid website link:", href);
      }
    });
  };

  return (
    <main className="browser-shell">
      <div className="browser-container">
        <header className="browser-header">
          <div className="brand">MiniWeb.</div>
          <div className="brand-subtitle">
            Explore a small world of websites.
          </div>
        </header>

        <div className="toolbar">
          <button
            className="nav-button"
            onClick={handleBack}
            disabled={historyIndex <= 0 || loading}
            title="Back"
          >
            ←
          </button>

          <button
            className="nav-button"
            onClick={handleForward}
            disabled={historyIndex >= history.length - 1 || loading}
            title="Forward"
          >
            →
          </button>

          <button
            className="nav-button"
            onClick={handleReload}
            disabled={historyIndex < 0 || loading}
            title="Reload"
          >
            ↻
          </button>

          <form className="address-form" onSubmit={handleNavigate}>
            <input
              className="address-input"
              type="text"
              placeholder="Enter address (e.g. ocean.zz)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <button className="go-button" type="submit" disabled={loading}>
              {loading ? "Loading..." : "Go"}
            </button>
          </form>
        </div>

        <section className="content-area">
          {loading && (
            <div className="welcome">
              <h2>Loading website...</h2>
            </div>
          )}

          {error && !loading && (
            <div className="welcome">
              <div className="welcome-icon">🌐</div>
              <h1>Website not found</h1>
              <p>{error}</p>
            </div>
          )}

          {!loading && !error && !site && (
            <div className="welcome">
              <div className="welcome-icon">🌐</div>
              <h1>Welcome to MiniWeb</h1>
              <p>
                Enter an address above to explore websites published by the
                community.
              </p>
              <div className="status-text">Your browser is ready.</div>
            </div>
          )}

          {site && !loading && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <h2>{site.title}</h2>
                <p style={{ color: "#778196" }}>{site.address}</p>
              </div>

              <iframe
                ref={iframeRef}
                title={site.title}
                srcDoc={`
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; font-src 'none'; connect-src 'none'; media-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none';"
    />
    ${site.html}
  `}
                sandbox="allow-same-origin"
                onLoad={handleIframeLoad}
                style={{
                  width: "100%",
                  minHeight: "500px",
                  border: "1px solid #e1e5ed",
                  borderRadius: "10px",
                  background: "white",
                }}
              />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
