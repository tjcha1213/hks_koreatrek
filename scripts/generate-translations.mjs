import fs from "node:fs/promises";
const source = JSON.parse(
  await fs.readFile("content/locales/source.json", "utf8"),
);
const locales = ["de", "es", "ru", "he", "zh-CN", "fr", "ja", "pt", "ko"];
const batches = [];
let batch = [],
  length = 0;
for (let i = 0; i < source.length; i++) {
  const row = `[K${i}] ${source[i]}`;
  if (length + row.length > 2800) {
    batches.push(batch);
    batch = [];
    length = 0;
  }
  batch.push([i, row]);
  length += row.length + 1;
}
if (batch.length) batches.push(batch);
async function translate(text, locale) {
  const u = new URL("https://translate.googleapis.com/translate_a/single");
  for (const [key, value] of Object.entries({
    client: "gtx",
    sl: "en",
    tl: locale,
    dt: "t",
    q: text,
  }))
    u.searchParams.set(key, value);
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(25000) });
      if (!r.ok) throw Error(`HTTP ${r.status}`);
      const data = await r.json();
      return data[0].map((x) => x[0] || "").join("");
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}
for (const locale of locales) {
  const filename = `content/locales/${locale}.json`;
  let catalog = {};
  try {
    catalog = JSON.parse(await fs.readFile(filename, "utf8"));
  } catch {}
  let cursor = 0;
  async function worker() {
    while (cursor < batches.length) {
      const rows = batches[cursor++].filter(([i]) => !catalog[source[i]]);
      if (!rows.length) continue;
      const translated = await translate(
        rows.map((x) => x[1]).join("\n"),
        locale,
      );
      const entries = [
        ...translated.matchAll(
          /\[\s*K\s*(\d+)\s*\]\s*([\s\S]*?)(?=\[\s*K\s*\d+\s*\]|$)/g,
        ),
      ];
      for (const [, i, value] of entries) {
        if (rows.some((r) => r[0] === +i) && value.trim())
          catalog[source[+i]] = value.trim();
      }
      for (const [i] of rows)
        if (!catalog[source[i]])
          catalog[source[i]] = await translate(source[i], locale);
      await fs.writeFile(filename, JSON.stringify(catalog, null, 2) + "\n");
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  // Write once more after workers finish so checkpoints cannot leave stale data.
  await fs.writeFile(filename, JSON.stringify(catalog, null, 2) + "\n");
  console.log(`${locale}: ${Object.keys(catalog).length}/${source.length}`);
}
