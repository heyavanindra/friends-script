"use client";

import { Coffee, Menu, Shuffle, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { episodes } from "@/lib/episodes";

const navigation = [
  { href: "/#menu", label: "The Menu" },
  { href: "/#winter", label: "Winter Specials" },
  { href: "/bookmarks", label: "Bookmarks" },
];
const ease = [0.23, 1, 0.32, 1] as const;
const spring = { type: "spring", duration: 0.28, bounce: 0 } as const;

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="brand" href="/" aria-label="Friends Scripts home" onClick={onClick}>
      <Coffee size={21} strokeWidth={1.75} aria-hidden="true" />
      <span>Friends Scripts</span>
    </Link>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled((current) => current ? value >= 12 : value > 24);
  });

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 640px)");
    function onPointer(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    function onBreakpoint(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  function surprise() {
    const choices = episodes.filter(({ id }) => pathname !== `/scripts/${id}`);
    const episode = choices[Math.floor(Math.random() * choices.length)];
    setOpen(false);
    router.push(`/scripts/${episode.id}`);
  }

  return (
    <header className="site-header" data-sticky-nav>
      <div className="page-width">
        <motion.nav className="header-inner" aria-label="Main navigation" ref={nav} initial={false}
          animate={{ maxWidth: scrolled && !reduceMotion ? "35rem" : "42rem" }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease }} onMouseLeave={() => setHovered(null)}>
          <Brand onClick={() => setOpen(false)} />
          <div className="desktop-links">
            {navigation.map(({ href, label }) => (
              <Link key={href} className="nav-link" href={href} aria-current={pathname === href ? "page" : undefined}
                onMouseEnter={() => setHovered(href)} onFocus={() => setHovered(href)} onBlur={() => setHovered(null)}>
                {pathname === href && <motion.span className="nav-active" layoutId={reduceMotion ? undefined : "nav-active"} transition={spring} aria-hidden="true" />}
                <AnimatePresence>
                  {hovered === href && pathname !== href && <motion.span className="nav-hover" layoutId={reduceMotion ? undefined : "nav-hover"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring} aria-hidden="true" />}
                </AnimatePresence>
                {label}
              </Link>
            ))}
          </div>
          <div className="nav-actions">
            <button className="icon-button" type="button" aria-label="Surprise me" title="Surprise me" onClick={surprise}><Shuffle size={17} aria-hidden="true" /></button>
            <button className="icon-button nav-toggle" type="button" ref={trigger} onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls={open ? "mobile-navigation" : undefined}>
              <span className="icon-swap" data-open={open} aria-hidden="true"><Menu size={19} /><X size={19} /></span>
            </button>
          </div>
          <AnimatePresence>
            {open && <motion.div id="mobile-navigation" className="mobile-navigation" initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -6 }} transition={{ duration: reduceMotion ? 0.12 : 0.24, ease }}>
              {navigation.map(({ href, label }, index) => (
                <motion.div key={href} initial={reduceMotion ? false : { y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2, delay: reduceMotion ? 0 : 0.03 * (index + 1), ease }}>
                  <Link href={href} className="nav-link" aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>
                </motion.div>
              ))}
            </motion.div>}
          </AnimatePresence>
        </motion.nav>
      </div>
    </header>
  );
}
