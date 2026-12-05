import type { Metadata } from "next";
import { SavedEpisodes } from "@/app/components/reading-shelf";

export const metadata: Metadata = { title: "Bookmarks" };

export default function BookmarksPage() {
  return (
    <main id="main-content" className="page-width saved-page">
      <header className="text-reveal">
        <h1 className="type-page-title">Bookmarks</h1>
        <p className="type-body">Pick up where you left off in a saved script.</p>
      </header>
      <SavedEpisodes />
    </main>
  );
}
