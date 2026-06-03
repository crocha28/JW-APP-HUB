/**
 * Obtém matérias de reunião da Biblioteca Online (WOL) — pt-PT / Portugal.
 * Usado pela rota Vercel e pelo middleware de desenvolvimento do Vite.
 */

const WOL_MEETINGS = "https://wol.jw.org/pt-PT/wol/meetings/r296/lp-tpo";
const WOL_DOC = "https://wol.jw.org/pt-PT/wol/d/r296/lp-tpo";
const UA = "JW-App-Hub/1.0 (congregation scheduling; +https://github.com/crocha28/JW-APP-HUB)";

const PT_MONTHS = {
  janeiro: 0,
  fevereiro: 1,
  março: 2,
  marco: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
};

function stripHtml(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function parsePtDayMonth(text, defaultYear) {
  const m = text.match(/(\d{1,2})\s+de\s+([a-zçãóéíú]+)(?:\s+de\s+(\d{4}))?/i);
  if (!m) return null;
  const monthKey = m[2].toLowerCase();
  const month = PT_MONTHS[monthKey];
  if (month === undefined) return null;
  const year = m[3] ? Number(m[3]) : defaultYear;
  return new Date(year, month, Number(m[1]));
}

/** Interpreta intervalos como "1 a 7 de junho" ou "29 de dezembro de 2025 a 4 de janeiro de 2026". */
export function parseWeekDateRange(label, meetingYear) {
  const text = label.replace(/\s+/g, " ").trim();
  const crossYear = text.match(
    /(\d{1,2})\s+de\s+([a-zçãóéíú]+)\s+de\s+(\d{4})\s+a\s+(\d{1,2})\s+de\s+([a-zçãóéíú]+)\s+de\s+(\d{4})/i,
  );
  if (crossYear) {
    const start = parsePtDayMonth(
      `${crossYear[1]} de ${crossYear[2]} de ${crossYear[3]}`,
      Number(crossYear[3]),
    );
    const end = parsePtDayMonth(
      `${crossYear[4]} de ${crossYear[5]} de ${crossYear[6]}`,
      Number(crossYear[6]),
    );
    if (start && end) {
      end.setHours(23, 59, 59, 999);
      return { start, end };
    }
  }
  const sameMonth = text.match(
    /(\d{1,2})\s+a\s+(\d{1,2})\s+de\s+([a-zçãóéíú]+)(?:\s+de\s+(\d{4}))?/i,
  );
  if (sameMonth) {
    const year = sameMonth[4] ? Number(sameMonth[4]) : meetingYear;
    const start = parsePtDayMonth(`${sameMonth[1]} de ${sameMonth[3]}`, year);
    const end = parsePtDayMonth(`${sameMonth[2]} de ${sameMonth[3]}`, year);
    if (start && end) {
      end.setHours(23, 59, 59, 999);
      return { start, end };
    }
  }
  return null;
}

function toneForHeading(heading) {
  const h = heading.toUpperCase();
  if (h.includes("TESOUROS")) return "treasures";
  if (h.includes("EMPENHE")) return "ministry";
  if (h.includes("VIVER COMO CRIST")) return "living";
  if (h.includes("DISCURSO")) return "weekend";
  return "neutral";
}

function extractDuration(block) {
  const m = block.match(/\((\d+)\s*min\.?\)/i);
  return m ? `${m[1]} min` : undefined;
}

export function parseMwbDocument(html) {
  const readingBlock =
    html.match(/<h2[^>]*data-pid="2"[^>]*>[\s\S]*?<\/h2>/i)?.[0] ??
    html.match(/<h2[^>]*>\s*<a[^>]*class="b"[^>]*>[\s\S]*?<\/h2>/i)?.[0];
  const weeklyBibleReading = readingBlock ? stripHtml(readingBlock) : undefined;

  const sections = [];
  let current = null;

  const h2Re = /<h2[^>]*>[\s\S]*?<strong>([^<]+)<\/strong>/gi;
  const h3Re = /<h3[^>]*data-pid="(\d+)"[^>]*>([\s\S]*?)<\/h3>/gi;
  const pAfterRe = /<p[^>]*data-pid="(\d+)"[^>]*>([\s\S]*?)<\/p>/gi;

  const h3Parts = [...html.matchAll(h3Re)].map((m) => ({
    pid: m[1],
    html: m[2],
    index: m.index ?? 0,
  }));

  const paragraphs = [...html.matchAll(pAfterRe)].map((m) => ({
    pid: m[1],
    text: stripHtml(m[2]),
    index: m.index ?? 0,
  }));

  const sectionHeaders = [...html.matchAll(h2Re)].map((m) => ({
    heading: stripHtml(m[1]),
    index: m.index ?? 0,
  }));

  function sectionForIndex(idx) {
    let heading = "Programa";
    for (const s of sectionHeaders) {
      if (s.index <= idx) heading = s.heading;
      else break;
    }
    return heading;
  }

  for (const part of h3Parts) {
    const title = stripHtml(part.html).replace(/\s*\|\s*/g, " · ");
    const duration = extractDuration(part.html);
    const heading = sectionForIndex(part.index);
    const tone = toneForHeading(heading);

    if (!current || current.heading !== heading) {
      current = { heading, tone, parts: [] };
      sections.push(current);
    }

    const noteParts = paragraphs.filter(
      (p) => p.index > part.index && p.index < part.index + 1200 && /^\(/.test(p.text),
    );
    const note = noteParts[0]?.text?.replace(/^\(|\)\.?$/g, "");

    current.parts.push({
      key: `p${part.pid}`,
      title,
      duration,
      note: note && note.length < 200 ? note : undefined,
    });
  }

  return {
    weeklyBibleReading: weeklyBibleReading || undefined,
    sections,
  };
}

export function parseWeekIndexPage(html, year, week) {
  const weekLabelMatch = html.match(
    /cardLine1Prominent"><span class="sectionIcon"><\/span>\s*([^<]+)/,
  );
  const weekLabel = weekLabelMatch ? stripHtml(weekLabelMatch[1]) : `Semana ${week}`;
  const range = parseWeekDateRange(weekLabel, year);
  if (!range) return null;

  const mwbMatch = html.match(/href="\/pt-PT\/wol\/d\/r296\/lp-tpo\/(\d+)"/);
  const mwbDocId = mwbMatch?.[1];

  const wtSection = html.split(/Estudo de 'A Sentinela'|Estudo de A Sentinela/i)[1];
  let watchtowerStudy;
  if (wtSection) {
    const wtTitle = wtSection.match(
      /cardLine1Prominent"><span class="sectionIcon"><\/span>\s*([^<]+)/,
    );
    watchtowerStudy = wtTitle ? stripHtml(wtTitle[1]) : undefined;
  }

  return {
    year,
    week,
    weekLabel,
    start: range.start.toISOString(),
    end: range.end.toISOString(),
    wolUrl: `${WOL_MEETINGS}/${year}/${week}`,
    mwbDocId,
    watchtowerStudy,
  };
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "text/html" },
    redirect: "follow",
  });
  if (!res.ok) return null;
  return res.text();
}

export async function getCurrentWolWeek() {
  const res = await fetch(WOL_MEETINGS, {
    headers: { "User-Agent": UA },
    redirect: "follow",
  });
  const match = res.url.match(/\/(\d{4})\/(\d{1,2})\/?$/);
  if (!match) return { year: new Date().getFullYear(), week: 1 };
  return { year: Number(match[1]), week: Number(match[2]) };
}

async function loadWeek(year, week) {
  const html = await fetchText(`${WOL_MEETINGS}/${year}/${week}`);
  if (!html || html.includes("Não foi possível")) return null;

  const index = parseWeekIndexPage(html, year, week);
  if (!index?.mwbDocId) return null;

  const mwbHtml = await fetchText(`${WOL_DOC}/${index.mwbDocId}`);
  if (!mwbHtml) return { ...index, midweek: null };

  const midweek = parseMwbDocument(mwbHtml);
  return { ...index, midweek };
}

const week1StartCache = new Map();

async function getWeek1Start(year) {
  if (week1StartCache.has(year)) return week1StartCache.get(year);
  const html = await fetchText(`${WOL_MEETINGS}/${year}/1`);
  if (!html) return null;
  const index = parseWeekIndexPage(html, year, 1);
  if (!index) return null;
  week1StartCache.set(year, new Date(index.start));
  return week1StartCache.get(year);
}

function approxWeekRange(year, week, week1Start) {
  const start = new Date(week1Start);
  start.setDate(start.getDate() + (week - 1) * 7);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

async function enumerateWeekCoords(from, to) {
  const { year: cy, week: cw } = await getCurrentWolWeek();
  const years = new Set([cy - 1, cy, cy + 1, from.getFullYear(), to.getFullYear()]);
  const anchors = new Map();
  for (const y of years) {
    const anchor = await getWeek1Start(y);
    if (anchor) anchors.set(y, anchor);
  }

  const coords = new Set();
  const add = (y, w) => coords.add(`${y}-${w}`);

  add(cy, cw);

  for (const [year, anchor] of anchors) {
    for (let w = 1; w <= 53; w++) {
      const { start, end } = approxWeekRange(year, w, anchor);
      if (end >= from && start <= to) add(year, w);
    }
  }

  return [...coords].map((key) => {
    const [y, w] = key.split("-").map(Number);
    return { year: y, week: w };
  });
}

async function mapPool(items, limit, fn) {
  const results = [];
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export async function loadWeeksInRange(fromDate, toDate) {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  from.setHours(0, 0, 0, 0);
  to.setHours(23, 59, 59, 999);

  const coords = await enumerateWeekCoords(from, to);
  const loaded = await mapPool(coords, 5, ({ year, week }) => loadWeek(year, week));

  return loaded
    .filter(Boolean)
    .filter((wk) => new Date(wk.end) >= from && new Date(wk.start) <= to)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
}

export async function handleWolMeetingsRequest(url) {
  const params = new URL(url, "http://localhost").searchParams;
  const fromParam = params.get("from");
  const toParam = params.get("to");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const from = fromParam ? new Date(fromParam) : today;
  const to = toParam ? new Date(toParam) : new Date(today);
  if (!toParam) to.setMonth(to.getMonth() + 4);

  if (Number.isNaN(+from) || Number.isNaN(+to)) {
    return { status: 400, body: { error: "Parâmetros from/to inválidos (YYYY-MM-DD)." } };
  }

  try {
    const weeks = await loadWeeksInRange(from, to);
    return {
      status: 200,
      body: { weeks, fetchedAt: new Date().toISOString() },
      headers: { "Cache-Control": "public, max-age=3600" },
    };
  } catch (err) {
    console.error("wol-meetings error", err);
    return { status: 502, body: { error: "Não foi possível obter matérias da WOL." } };
  }
}
