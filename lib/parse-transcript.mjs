import { loadBuffer } from "cheerio";

const blockTags = new Set(["address", "blockquote", "center", "div", "h1", "h2", "h3", "h4", "li", "p", "pre", "table", "tr"]);
const sceneStart = /^\s*[\[({]?\s*(?:scene\s*[:;]|(?:cut|fade|dissolve)\s+to\b|opening credits\b|closing credits\b|commercial break\b|end(?:\s+credits)?\s*[\].!) ]*$)/i;
const speakerStart = /^([\p{L}\d][\p{L}\d .’'&/–-]{0,34}):\s*(.*)$/u;

/** @typedef {{ kind: 'scene' | 'direction' | 'dialogue' | 'text', text: string, speaker?: string }} TranscriptLine */

/** @param {Buffer} buffer @returns {TranscriptLine[]} */
export function parseTranscript(buffer) {
  const $ = loadBuffer(buffer, { encoding: { defaultEncoding: "windows-1252" } });
  $("script, style, img, map, iframe, object, link, meta, noscript").remove();
  $("body > h1, body > h2").each((_, heading) => {
    if (!sceneStart.test($(heading).text())) $(heading).remove();
  });
  $("body a").each((_, anchor) => {
    if (/^(?:back to (?:the )?(?:main|index)|(?:previous|next) episode|season [\d]+ index)/i.test($(anchor).text().trim())) {
      $(anchor).remove();
    }
  });

  /** @type {string[]} */
  const chunks = [];
  /** @param {import('domhandler').AnyNode} node */
  function visit(node) {
    if (node.type === "text") {
      chunks.push(node.data.replace(/\s+/gu, " "));
      return;
    }
    if (!("children" in node)) return;
    const tag = "name" in node ? node.name : "";
    const isBlock = blockTags.has(tag) || tag === "hr" || tag === "br";
    if (isBlock) chunks.push("\n");
    for (const child of node.children) visit(child);
    if (isBlock) chunks.push("\n");
  }

  for (const node of $("body").contents().toArray()) visit(node);
  return chunks.join("").split("\n").flatMap((chunk) => {
    const text = chunk.replace(/\s+/gu, " ").trim();
    if (!text) return [];
    const speaker = text.match(speakerStart);
    /** @type {TranscriptLine} */
    let line = { kind: "text", text };
    if (sceneStart.test(text)) line = { kind: "scene", text };
    else if (speaker?.[2] && !/^(?:written by|transcribed by|additional transcribing by|original airdate|directed by|story by|teleplay by|note|credits?|season \d+)$/i.test(speaker[1])) {
      line = { kind: "dialogue", speaker: speaker[1], text: speaker[2] };
    } else if (/^\[[\s\S]+\]$|^\([^()]+\)$/.test(text)) line = { kind: "direction", text };
    return [line];
  });
}
