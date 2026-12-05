import type { Metadata } from "next";
import { BookOpen, ChevronLeft, ChevronRight, Coffee } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Suspense } from "react";
import { ReaderTools } from "@/app/components/reader-tools";
import { archiveFiles, archiveRepository, archiveRevision } from "@/lib/archive-source.mjs";
import { episodeById, episodeNumber, episodes, type Episode } from "@/lib/episodes";
import { parseTranscript } from "@/lib/parse-transcript.mjs";

export function generateStaticParams() {
  return Array.from(episodeById.keys(), (id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/scripts/[id]">): Promise<Metadata> {
  const { id } = await params;
  const episode = episodeById.get(id);
  if (!episode) return {};
  return { title: episode.title, description: `Read ${episode.title} in the Friends Scripts Central Perk Edition.` };
}

async function readTranscript(episode: Episode) {
  const file = `${episode.id}.html`;
  try {
    return parseTranscript(await readFile(join(process.cwd(), "data", "transcripts", file)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  try {
    const response = await fetch(`${archiveFiles}/${file}`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) });
    if (response.ok) return parseTranscript(Buffer.from(await response.arrayBuffer()));
  } catch {}
  return [];
}

async function ScriptText({ episode }: { episode: Episode }) {
  await io();
  const lines = await readTranscript(episode);
  if (!lines.length) {
    return <p className="reader-message">The script is temporarily unavailable. <a href={`${archiveRepository}/blob/${archiveRevision}/season/${episode.id}.html`}>Open the source transcript</a>.</p>;
  }

  const scenes = lines.flatMap((line, index) => line.kind === "scene" ? [{ id: `scene-${index}`, label: line.text.replace(/^\s*[\[({]\s*|[\])}]\s*$/g, "").replace(/^scene\s*:\s*/i, "").trim() }] : []);
  return (
    <ReaderTools episodeId={episode.id} scenes={scenes}>
      <div className="transcript" aria-label="Episode transcript">
        {lines.map((line, index) => {
          if (line.kind === "scene") return <h2 className="script-scene" key={index} id={`scene-${index}`} data-script-line={index} tabIndex={-1}>{line.text}</h2>;
          return (
            <p className={`script-${line.kind}`} key={index} data-script-line={index}>
              {line.speaker && <><strong>{line.speaker}</strong><span aria-hidden="true">:</span> </>}
              {line.text}
            </p>
          );
        })}
        <div className="script-end" aria-hidden="true"><span /><Coffee size={25} strokeWidth={1.5} /><span /></div>
      </div>
    </ReaderTools>
  );
}

async function EpisodeReader({ params }: Pick<PageProps<"/scripts/[id]">, "params">) {
  const { id } = await params;
  const episode = episodeById.get(id);
  if (!episode) notFound();
  const index = episodes.findIndex((item) => item.id === episode.id);
  const previous = index > 0 ? episodes[index - 1] : undefined;
  const next = index !== -1 ? episodes[index + 1] : undefined;
  const alternate = id === "0423" ? episodeById.get("0423uncut") : id === "0423uncut" ? episodeById.get("0423") : undefined;

  return (
    <div className="reader-width">
      <Link className="archive-back" href={`/?season=${episode.season}#menu`}><ChevronLeft size={18} aria-hidden="true" /> Back to the script menu</Link>
      <header className="reader-heading text-reveal">
        <h1 className="editorial-title">{episode.title}</h1>
        <p className="type-meta"><BookOpen size={16} strokeWidth={1.5} aria-hidden="true" /> Season {episode.season} <span aria-hidden="true">·</span> {episode.extra ? "Bonus script" : `Episode${episode.first === episode.last ? "" : "s"} ${episodeNumber(episode)}`}</p>
        {alternate && <Link className="content-link reader-alternate" href={`/scripts/${alternate.id}`}>{episode.extra ? "Read the standard version" : "Read the uncut version"}</Link>}
      </header>
      <Suspense fallback={<p className="reader-message" role="status">Opening the script…</p>}>
        <ScriptText episode={episode} />
      </Suspense>
      {(previous || next) && (
        <nav className="reader-pagination" aria-label="Adjacent episodes">
          {previous && (
            <Link className="previous-script" href={`/scripts/${previous.id}`}>
              <ChevronLeft aria-hidden="true" size={20} />
              <span><small>Previous script</small>{previous.title}</span>
            </Link>
          )}
          {next && (
            <Link className="next-script" href={`/scripts/${next.id}`}>
              <span><small>Next script</small>{next.title}</span>
              <ChevronRight aria-hidden="true" size={20} />
            </Link>
          )}
        </nav>
      )}
      <p className="reader-credit">Transcript archived by <a href={archiveRepository} target="_blank" rel="noreferrer">edersoncorbari</a>.</p>
    </div>
  );
}

export default function ScriptPage({ params }: PageProps<"/scripts/[id]">) {
  return (
    <main id="main-content" className="reader-page">
      <Suspense fallback={<div className="reader-width"><p className="reader-message" role="status">Opening the script…</p></div>}>
        <EpisodeReader params={params} />
      </Suspense>
    </main>
  );
}
