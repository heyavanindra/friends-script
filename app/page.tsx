import { BookOpen, CalendarDays, Layers3, Snowflake } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { archiveRepository } from "@/lib/archive-source.mjs";
import { episodeById, episodeCode, episodeCount, winterSpecials } from "@/lib/episodes";
import { CafeHero } from "./components/cafe-hero";
import { EpisodeMenu } from "./components/episode-menu";
import { ContinueReading } from "./components/reading-shelf";
import { Brand } from "./components/site-header";
import { TornPaperCorners } from "./components/torn-paper-corners";

export default function Home() {
  preload("/images/central-perk-winter.webp", { as: "image" });
  return (
    <main id="main-content">
      <TornPaperCorners />
      <CafeHero />
      <aside className="archive-strip page-width" aria-label="About the archive">
        <div className="archive-strip-inner">
          <span><Layers3 aria-hidden="true" /> <strong>10</strong> seasons</span>
          <span><BookOpen aria-hidden="true" /> <strong>{episodeCount}</strong> episodes</span>
          <span><CalendarDays aria-hidden="true" /> <strong>1994–2004</strong></span>
        </div>
      </aside>
      <ContinueReading />
      <EpisodeMenu />
      <section id="winter" className="winter-section" aria-labelledby="winter-heading">
        <div className="page-width">
          <p className="type-caption section-kicker"><Snowflake size={15} strokeWidth={1.55} aria-hidden="true" /> Seasonal reading</p>
          <h2 id="winter-heading" className="type-section-label">Winter specials</h2>
          <div className="winter-grid">
            {winterSpecials.map((pick) => {
              const episode = episodeById.get(pick.id)!;
              return (
                <Link href={`/scripts/${episode.id}`} className="winter-card" key={pick.id} prefetch={false}>
                  <div className="winter-card-image">
                    <Image src={`/images/${pick.image}.webp`} fill sizes="(max-width: 479px) 110px, (max-width: 639px) 136px, 210px" alt="" />
                  </div>
                  <div className="winter-card-body">
                    <p className="type-caption winter-card-meta">{episodeCode(episode)}</p>
                    <h3>{episode.title}</h3>
                    <p className="winter-card-description">{pick.description}</p>
                    <span className="winter-cta"><BookOpen size={16} aria-hidden="true" /> Read the script</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <footer id="about" className="site-footer">
        <div className="page-width footer-inner">
          <div className="footer-copy">
            <Brand />
            <p>A fan-made reading room inspired by the coffeehouse where Rachel, Monica, Phoebe, Joey, Chandler and Ross kept coming back to the same orange couch.</p>
          </div>
          <nav className="footer-links" aria-label="Archive credits and extras">
            <Link href="/scripts/07outtakes">Season seven outtakes</Link>
            <a href={archiveRepository} target="_blank" rel="noreferrer">Transcript source</a>
            <a href="https://commons.wikimedia.org/wiki/File:Cafe_ambiance.ogg" target="_blank" rel="noreferrer">Café audio by Marble Toast</a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
