"use client";

import { useState, useRef, useEffect } from "react";
import { API_URL } from "./lib/api";

interface Site {
  _id?: string;
  address: string;
  title: string;
  html: string;
  author: string | { _id?: string; name: string };
}

interface HistoryEntry {
  address: string;
  site: Site | null;
  error: string;
}

interface Person {
  _id: string;
  name: string;
}

export default function Home() {
  const [people, setPeople] = useState<Person[]>([]);
  const [selectedPerson, setSelectedPerson] = useState("");
  const [newPersonName, setNewPersonName] = useState("");
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [personError, setPersonError] = useState("");

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [address, setAddress] = useState("");
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Site[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const saveVisit = async (
    address: string,
    found: boolean,
    navigationType: "typed" | "link" = "typed",
  ) => {
    if (!selectedPerson) return;

    try {
      const response = await fetch(`${API_URL}/visits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          person: selectedPerson,
          address,
          navigationType,
          found,
        }),
      });
      if (!response.ok) {
        console.error("Failed to save visit:");
      }
    } catch (err) {
      console.error("Failed to save visit:", err);
    }
  };

  const navigate = async (
    targetAddress: string,
    addToHistory = true,
    navigationType: "typed" | "link" = "typed",
  ) => {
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
      await saveVisit(cleanAddress, true, navigationType);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      newEntry = {
        address: cleanAddress,
        site: null,
        error: message,
      };

      setError(message);
      await saveVisit(cleanAddress, false, navigationType);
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

  useEffect(() => {
    const fetchPeople = async () => {
      setPeopleLoading(true);
      setPersonError("");

      try {
        const response = await fetch(`${API_URL}/people`);

        if (!response.ok) {
          throw new Error("Failed to fetch people.");
        }

        const data: Person[] = await response.json();
        setPeople(data);
      } catch (err) {
        setPersonError(
          err instanceof Error ? err.message : "Something went wrong.",
        );
      } finally {
        setPeopleLoading(false);
      }
    };
    fetchPeople();
  }, []);

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    // if(!selectedPerson) {
    //   setError("Please select a person before navigating.");
    //   return;
    // }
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
          navigate(targetAddress, true, "link");
        }
      } catch {
        console.log("Invalid website link:", href);
      }
    });
  };

  const handleCreatePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newPersonName.trim();
    if (!name) return;
    setPersonError("");

    try {
      const response = await fetch(`${API_URL}/people`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create person.");
      }

      setPeople((previous) => [...previous, data]);
      setSelectedPerson(data._id);
      setNewPersonName("");

      alert(`Person ${data.name} created successfully!`);
    } catch (err) {
      setPersonError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setSearchResults([]);
      setSearchError("Please enter a search term.");
      return;
    }

    setSearchLoading(true);
    setSearchError("");
    setSearchResults([]);

    try {
      const response = await fetch(
        `http://localhost:4000/api/sites/search?q=${encodeURIComponent(query)}`,
      );

      if (!response.ok) {
        throw new Error("Search failed.");
      }

      const data: Site[] = await response.json();

      const filteredResults = selectedPerson
        ? data.filter((item) => {
            const authorId =
              typeof item.author === "string" ? item.author : item.author?._id;

            return authorId === selectedPerson;
          })
        : data;

      setSearchResults(filteredResults);

      if (filteredResults.length === 0) {
        setSearchError(
          selectedPerson
            ? "No websites found for this person."
            : "No matching websites found.",
        );
      }
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <main className="browser-shell">
      <div className="browser-container">
        <header className="browser-header">
          <div className="brand">MiniWeb.</div>
          <div className="brand-subtitle">
            Explore a small world of websites.
          </div>

          {/* Person Selector */}
          <div
            style={{
              display: "flex",
              gap: "10px",
              alignItems: "center",
              marginTop: "15px",
              flexWrap: "wrap",
            }}
          >
            <label htmlFor="person-select">Browsing as:</label>

            <select
              id="person-select"
              value={selectedPerson}
              onChange={(e) => {
                setSelectedPerson(e.target.value);
                setHistory([]);
                setHistoryIndex(-1);
                setAddress("");
                setSite(null);
                setError("");
              }}
              disabled={peopleLoading}
            >
              <option value="">Select person</option>

              {people.map((person) => (
                <option key={person._id} value={person._id}>
                  {person.name}
                </option>
              ))}
            </select>

            <form
              onSubmit={handleCreatePerson}
              style={{
                display: "flex",
                gap: "5px",
              }}
            >
              <input
                value={newPersonName}
                onChange={(e) => setNewPersonName(e.target.value)}
                placeholder="New person name"
              />

              <button type="submit">Add Person</button>
            </form>
          </div>

          {personError && <p style={{ color: "red" }}>{personError}</p>}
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

          <form className="address-form" onSubmit={handleSearch}>
            <input
              className="address-input"
              type="text"
              placeholder="Enter address (e.g. ocean.zz)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button
              className="go-button"
              type="submit"
              disabled={searchLoading}
            >
              {searchLoading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        <section className="content-area">
          {searchLoading && (
            <div className="welcome">
              <h2>Searching websites...</h2>
            </div>
          )}

          {loading && (
            <div className="welcome">
              <h2>Loading website...</h2>
            </div>
          )}

          {!searchLoading && searchResults.length > 0 && !site && (
            <div>
              <h2>Search Results</h2>

              {searchResults.map((result) => (
                <div
                  key={result._id}
                  style={{
                    padding: "15px",
                    marginBottom: "10px",
                    border: "1px solid #e1e5ed",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                  onClick={() => navigate(result.address)}
                >
                  <h3>{result.title}</h3>
                  <p>{result.address}</p>
                  <small>
                    By:{" "}
                    {typeof result.author === "string"
                      ? result.author
                      : result.author?.name || "Unknown"}
                  </small>
                </div>
              ))}
            </div>
          )}

          {!searchLoading &&
            searchQuery.trim() &&
            searchResults.length === 0 &&
            !loading && (
              <div className="welcome">
                <h2>No websites found</h2>
                <p>Try another search keyword.</p>
              </div>
            )}

          {error && !loading && (
            <div className="welcome">
              <div className="welcome-icon">🌐</div>
              <h1>Website not found</h1>
              <p>{error}</p>
            </div>
          )}
          {!loading &&
            !searchLoading &&
            !error &&
            !site &&
            !searchQuery.trim() && (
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
