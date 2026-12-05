"use client";

import { BookOpen, ChevronDown, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { episodeCode, episodeNumber, episodes, seasonYears, seasons } from "@/lib/episodes";

const firstPageSize = 6;
const searchable = (value: string) => value.toLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const searchIndex = episodes.map((episode) => {
  const aliases = Array.from({ length: episode.last! - episode.first! + 1 }, (_, offset) => {
    const number = episode.first! + offset;
    const season = String(episode.season).padStart(2, "0");
    const padded = String(number).padStart(2, "0");
    return `s${season}e${padded} s${episode.season}e${number} s${episode.season} e${number} s${season} e${padded} ${season}${padded} ${episode.season}x${padded} season ${episode.season} episode ${number}`;
  });
  return {
    episode,
    terms: searchable(`${episode.title} ${aliases.join(" ")} ${episode.id === "0101" ? "pilot" : ""}`),
  };
});

export function EpisodeMenu() {
  const [season, setSeason] = useState(1);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const terms = searchable(query).split(" ").filter(Boolean);
  const searching = terms.length > 0;
  const matches = searching
    ? searchIndex.filter((item) => terms.every((term) => item.terms.includes(term))).map((item) => item.episode)
    : episodes.filter((episode) => episode.season === season);
  const displayed = expanded ? matches : matches.slice(0, firstPageSize);

  useEffect(() => {
    function syncSeason() {
      const value = Number(new URLSearchParams(window.location.search).get("season"));
      setSeason(seasons.includes(value) ? value : 1);
    }
    syncSeason();
    window.addEventListener("popstate", syncSeason);
    return () => window.removeEventListener("popstate", syncSeason);
  }, []);

  useEffect(() => {
    const tab = buttons.current[season - 1];
    const container = track.current;
    if (!tab || !container) return;
    const bounds = tab.getBoundingClientRect();
    const visible = container.getBoundingClientRect();
    const overflow = bounds.right > visible.right ? bounds.right - visible.right + 4 : bounds.left < visible.left ? bounds.left - visible.left - 4 : 0;
    if (overflow) container.scrollBy({ left: overflow, behavior: reduceMotion ? "instant" : "smooth" });
  }, [season, reduceMotion]);

  function selectSeason(value: number) {
    setSeason(value);
    setQuery("");
    setExpanded(false);
    const url = new URL(window.location.href);
    url.searchParams.set("season", String(value));
    window.history.replaceState(null, "", url);
  }

  function moveSeason(event: KeyboardEvent<HTMLButtonElement>, value: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const next = step ? (value - 1 + step + seasons.length) % seasons.length : event.key === "Home" ? 0 : event.key === "End" ? seasons.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    selectSeason(next + 1);
    buttons.current[next]?.focus({ preventScroll: true });
  }

  return (
    <section id="menu" className="episode-section page-width" aria-labelledby="menu-heading">
      <div className="section-heading">
        <div>
          <h2 id="menu-heading" className="type-section-label">The script menu</h2>
        </div>
        <div className="episode-search" role="search">
          <Search size={19} strokeWidth={1.65} aria-hidden="true" />
          <input ref={search} type="search" aria-label="Search episode titles or numbers" placeholder="Find an episode…" value={query} onChange={(event) => { setQuery(event.target.value); setExpanded(false); }} />
          {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); setExpanded(false); search.current?.focus(); }}><X size={17} aria-hidden="true" /></button>}
        </div>
      </div>

      <div className="season-picker" role="group" aria-label="Browse by season" ref={track}>
        {seasons.map((value) => (
          <button key={value} className="season-tab" type="button" ref={(button) => { buttons.current[value - 1] = button; }} aria-pressed={!searching && value === season} tabIndex={season === value ? 0 : -1} onClick={() => selectSeason(value)} onKeyDown={(event) => moveSeason(event, value)}>
            {!searching && value === season && <motion.span className="season-pill" layoutId={reduceMotion ? undefined : "season-pill"} transition={{ type: "spring", duration: 0.28, bounce: 0 }} aria-hidden="true" />}
            Season {value}
          </button>
        ))}
      </div>

      <div className="season-caption" aria-live="polite">
        <h3>{searching ? "Search results" : `Season ${season}`}</h3>
        <span>{searching ? `${matches.length} ${matches.length === 1 ? "match" : "matches"}` : `${seasonYears[season - 1]} · ${matches.length} scripts`}</span>
      </div>
      <div ref={list} id="episode-list">
        {displayed.length ? (
          <motion.ul key={searching ? "search" : season} className="episode-list" initial={reduceMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }} onMouseLeave={() => setHovered(null)}>
            {displayed.map((episode) => (
              <li key={episode.id}>
                <Link href={`/scripts/${episode.id}`} className="episode-link" prefetch={false} onMouseEnter={() => setHovered(episode.id)} onFocus={() => setHovered(episode.id)} onBlur={() => setHovered(null)}>
                  <AnimatePresence>
                    {hovered === episode.id && <motion.span className="episode-hover" layoutId={reduceMotion ? undefined : "episode-hover"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", duration: 0.22, bounce: 0 }} aria-hidden="true" />}
                  </AnimatePresence>
                  <span className="episode-index">{searching ? episodeCode(episode) : `EP ${episodeNumber(episode).padStart(2, "0")}`}</span>
                  <span className="episode-title">{episode.title}</span>
                  <BookOpen className="episode-book" size={17} strokeWidth={1.6} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </motion.ul>
        ) : <p className="empty-search">No episodes found. Try a title like “The Blackout” or an episode code like “S01E07”.</p>}
      </div>
      {matches.length > firstPageSize && (
        <button className="button menu-more" type="button" aria-controls="episode-list" aria-expanded={expanded} onClick={() => {
          if (expanded && list.current && list.current.getBoundingClientRect().top < 0) list.current.scrollIntoView({ block: "start", behavior: "instant" });
          setExpanded(!expanded);
        }}>
          <ChevronDown size={17} className={expanded ? "chevron-up" : undefined} aria-hidden="true" />
          {expanded ? "Show fewer" : `Show all ${matches.length} ${searching ? "results" : "scripts"}`}
        </button>
      )}
    </section>
  );
}
