"use client";

import { Bookmark, BookOpen, X } from "lucide-react";
import Link from "next/link";
import { episodeById, episodeCode } from "@/lib/episodes";
import { removeBookmark, useBookmarks, useContinuePosition } from "@/lib/reading-state";

export function ContinueReading() {
  const position = useContinuePosition();
  const episode = position && episodeById.get(position.episodeId);
  if (!episode) return null;
  return (
    <section className="continue-section page-width" aria-labelledby="continue-title">
      <h2 id="continue-title" className="type-section-label">Continue reading</h2>
      <Link className="continue-card" href={`/scripts/${episode.id}#resume`} scroll={false}>
        <span className="saved-icon"><BookOpen size={20} strokeWidth={1.6} aria-hidden="true" /></span>
        <span><span className="type-caption">{episodeCode(episode)}</span><strong>{episode.title}</strong></span>
        <span className="continue-action">Resume</span>
      </Link>
    </section>
  );
}

export function SavedEpisodes() {
  const bookmarks = useBookmarks();
  if (!bookmarks.length) {
    return (
      <div className="saved-empty">
        <Bookmark size={22} strokeWidth={1.5} aria-hidden="true" />
        <p>Use the bookmark button while reading a script to save your place here.</p>
        <Link className="button" href="/#menu">Browse scripts</Link>
      </div>
    );
  }

  return (
    <ul className="saved-list" aria-label="Bookmarked episodes">
      {bookmarks.map(({ episodeId }) => {
        const episode = episodeById.get(episodeId)!;
        return (
          <li className="saved-item" key={episodeId}>
            <Link href={`/scripts/${episodeId}#bookmark`} scroll={false} className="continue-card">
              <span className="saved-icon"><Bookmark size={18} strokeWidth={1.6} aria-hidden="true" /></span>
              <span><span className="type-caption">{episodeCode(episode)}</span><strong>{episode.title}</strong></span>
              <span className="continue-action">Resume</span>
            </Link>
            <button type="button" className="icon-button" aria-label={`Remove bookmark for ${episode.title}`} onClick={() => removeBookmark(episodeId)}><X size={19} aria-hidden="true" /></button>
          </li>
        );
      })}
    </ul>
  );
}
