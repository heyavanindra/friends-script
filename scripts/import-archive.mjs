import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadBuffer } from "cheerio";
import { archiveRepository, archiveRevision } from "../lib/archive-source.mjs";
import { parseTranscript } from "../lib/parse-transcript.mjs";

const sourceDirectory = process.argv[2];
const temporaryDirectory = sourceDirectory ? null : await mkdtemp(join(tmpdir(), "friends-archive-"));
const checkout = sourceDirectory ? resolve(sourceDirectory) : join(temporaryDirectory, "source");
const seasons = join(checkout, "season");
const destination = new URL("../data/transcripts/", import.meta.url);
const catalogPath = new URL("../data/episodes.json", import.meta.url);
const combinedEnd = { "0423": 24, "0523": 24, "0624": 25, "0723": 24, "0823": 24 };
const titleOverrides = {
  "0101": "The One Where Monica Gets a Roommate",
  "0208": "The One with the List",
  "0212-0213": "The One After the Super Bowl",
  "0215": "The One Where Ross and Rachel… You Know",
  "0218": "The One Where Dr. Ramoray Dies",
  "0302": "The One Where No One’s Ready",
  "0313": "The One Where Monica and Richard Are Just Friends",
  "0316": "The One the Morning After",
  "0321": "The One with a Chick and a Duck",
  "0403": "The One with the ’Cuffs",
  "0409": "The One Where They’re Going to Party!",
  "0420": "The One with All the Wedding Dresses",
  "0423": "The One with Ross’s Wedding",
  "0423uncut": "The One with Ross’s Wedding (Uncut)",
  "0503": "The One Hundredth",
  "0514": "The One Where Everybody Finds Out",
  "0517": "The One with Rachel’s Inadvertent Kiss",
  "0610": "The One with the Routine",
  "0711": "The One with All the Cheesecakes",
  "07outtakes": "Season Seven Outtakes",
  "0906": "The One with the Male Nanny",
  "0909": "The One with Rachel’s Phone Number",
  "0912": "The One with Phoebe’s Rats",
  "1016": "The One with Rachel’s Going Away Party",
  "1017-1018": "The Last One",
};

function displayTitle(title) {
  return title.replaceAll("'", "’").replace(/(?<=\s)(With|The|A|An|And|At|By|For|From|In|Of|On|To)(?=\s)/g, (word) => word.toLowerCase());
}

try {
  if (temporaryDirectory) {
    execFileSync("git", ["init", "-q", checkout]);
    execFileSync("git", ["-C", checkout, "fetch", "--depth=1", archiveRepository, archiveRevision], { stdio: "inherit" });
    execFileSync("git", ["-C", checkout, "checkout", "-q", "FETCH_HEAD"]);
  }

  const files = (await readdir(seasons)).filter((file) => /^(?:\d{4}(?:-\d{4})?|0423uncut|07outtakes)\.html$/.test(file)).sort();
  const catalog = [];
  for (const file of files) {
    const id = file.slice(0, -5);
    const season = Number(id.slice(0, 2));
    const extra = id === "0423uncut" || id === "07outtakes";
    const first = Number(id.slice(2, 4)) || null;
    const last = combinedEnd[id] ?? (Number(id.slice(7, 9)) || first);
    const buffer = await readFile(join(seasons, file));
    const $ = loadBuffer(buffer, { encoding: { defaultEncoding: "windows-1252" } });
    const sourceTitle = [$("h1").first().text(), $("title").text()]
      .map((title) => title.replace(/\s+/g, " ").match(/\bThe One\b.+/i)?.[0].trim())
      .find(Boolean);
    const title = titleOverrides[id] ?? (sourceTitle && displayTitle(sourceTitle));
    const lines = parseTranscript(buffer);
    if (!title || !lines.length) throw new Error(`Could not read episode ${id}`);
    catalog.push({ id, season, first, last, title, ...(extra && { extra }) });
  }

  if (new Set(catalog.map(({ season }) => season)).size !== 10) throw new Error("Expected all ten seasons");

  await mkdir(destination, { recursive: true });
  for (const file of files) await copyFile(join(seasons, file), new URL(file, destination));
  await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`Imported ${catalog.filter(({ extra }) => !extra).length} transcripts and ${catalog.filter(({ extra }) => extra).length} extras.`);
} finally {
  if (temporaryDirectory) await rm(temporaryDirectory, { recursive: true, force: true });
}
