"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Snowflake, Volume2, VolumeX } from "lucide-react";
import gsap from "gsap";
import Link from "next/link";

export function CafeHero() {
  const hero = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const flakes = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [snow, setSnow] = useState<boolean | null>(null);
  const [sound, setSound] = useState(false);
  const [soundError, setSoundError] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
    const sync = () => setSnow(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
      const region = hero.current;
      const image = art.current;
      if (!region || !image) return;
      const moveX = gsap.quickTo(image, "x", { duration: 0.9, ease: "power3.out" });
      const moveY = gsap.quickTo(image, "y", { duration: 0.9, ease: "power3.out" });
      const follow = (event: PointerEvent) => {
        const bounds = region.getBoundingClientRect();
        moveX(((event.clientX - bounds.left) / bounds.width - 0.5) * -16);
        moveY(((event.clientY - bounds.top) / bounds.height - 0.5) * -10);
      };
      const reset = () => { moveX(0); moveY(0); };
      region.addEventListener("pointermove", follow);
      region.addEventListener("pointerleave", reset);
      return () => {
        region.removeEventListener("pointermove", follow);
        region.removeEventListener("pointerleave", reset);
      };
    });
    return () => media.revert();
  }, []);

  useEffect(() => {
    const parent = flakes.current;
    if (!snow || !parent) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void import("./snowfall").then(({ mountSnowfall }) => {
      if (!cancelled) cleanup = mountSnowfall(parent);
    }).catch(() => {});
    return () => { cancelled = true; cleanup?.(); };
  }, [snow]);

  async function toggleAudio() {
    const player = audio.current;
    if (!player) return;
    setSoundError(false);
    if (!player.paused) {
      player.pause();
      return;
    }
    try {
      player.volume = 0.32;
      await player.play();
    } catch {
      setSoundError(true);
    }
  }

  return (
    <section className="page-width cafe-hero" aria-labelledby="hero-title">
      <div className="hero-copy text-reveal">
        <p className="type-caption hero-kicker"><Snowflake size={15} strokeWidth={1.6} aria-hidden="true" /> Central Perk · Winter Edition</p>
        <h1 id="hero-title" className="editorial-title">The One with the Scripts.</h1>
        <p className="type-body hero-description">The <i>Friends</i> scripts, from the pilot to the last one. Grab a coffee and settle into the orange couch.</p>
        <div className="hero-actions">
          <Link className="button" href="#menu"><BookOpen size={16} strokeWidth={1.7} aria-hidden="true" /> Browse scripts</Link>
          <Link className="content-link" href="/scripts/0101">Start with the pilot</Link>
        </div>
      </div>
      <div className="cafe-frame" ref={hero}>
        <div className="cafe-art" ref={art} aria-hidden="true" />
        <div className="cafe-shade" aria-hidden="true" />
        <div className="snow-layer" ref={flakes} aria-hidden="true" />
        <div className="atmosphere">
          {soundError && <span className="sound-message" role="status">Café sound is unavailable.</span>}
          <audio ref={audio} src="/audio/cafe-ambience.mp3" preload="none" loop onPlay={() => setSound(true)} onPause={() => setSound(false)} onError={() => setSound(false)} />
          <button type="button" className="button atmosphere-button" aria-pressed={sound} onClick={toggleAudio}>
            {sound ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />} Café sound
          </button>
          <button type="button" className="button atmosphere-button" aria-pressed={Boolean(snow)} onClick={() => setSnow(!snow)}>
            <Snowflake size={15} aria-hidden="true" /> Snow
          </button>
        </div>
      </div>
    </section>
  );
}
