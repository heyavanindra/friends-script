import catalog from "@/data/episodes.json";

export type Episode = (typeof catalog)[number];
export const episodes = catalog.filter((episode) => !episode.extra);
export const extras = catalog.filter((episode) => episode.extra);
export const episodeById = new Map(catalog.map((episode) => [episode.id, episode]));
export const seasons = Array.from({ length: 10 }, (_, index) => index + 1);
export const episodeCount = episodes.reduce((total, { first, last }) => total + (last! - first! + 1), 0);

export const seasonYears = ["1994–95", "1995–96", "1996–97", "1997–98", "1998–99", "1999–00", "2000–01", "2001–02", "2002–03", "2003–04"];

export function episodeNumber(episode: Episode) {
  if (episode.first === null) return "Bonus";
  return episode.first === episode.last ? `${episode.first}` : `${episode.first}–${episode.last}`;
}

export function episodeCode(episode: Episode) {
  const season = `${episode.season}`.padStart(2, "0");
  if (episode.first === null) return `S${season} · Bonus`;
  const first = `${episode.first}`.padStart(2, "0");
  const last = `${episode.last}`.padStart(2, "0");
  return `S${season} E${first}${first === last ? "" : `–${last}`}`;
}

export const winterSpecials = [
  { id: "0910", image: "christmas-in-tulsa", description: "A Christmas Eve at the office has Chandler thinking about what he’s missing back in New York." },
  { id: "0317", image: "the-ski-trip", description: "A trip to the slopes stalls when the gang gets stranded and has to call Ross for help." },
  { id: "0710", image: "the-holiday-armadillo", description: "Ross wants to teach Ben about Hanukkah. The costume shop has an unexpected solution." },
];
