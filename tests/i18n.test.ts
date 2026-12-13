import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createTranslator, languages, validLocale } from "../lib/i18n";
test("language cookies accept only the ten supported languages", () => {
  assert.equal(languages.length, 10);
  for (const { code } of languages) assert.equal(validLocale(code), code);
  for (const invalid of [null, "../../secret", "<script>", "iw", "EN"])
    assert.equal(validLocale(invalid), "en");
});
test("translations retain values and preserve whitespace around inline text", () => {
  const t = createTranslator({
    People: "Menschen",
    "Stop {0} of {1}": "Halt {0} von {1}",
  });
  assert.equal(t(" People "), " Menschen ");
  assert.equal(t("Stop 2 of 5"), "Halt 2 von 5");
  assert.equal(t(1800), 1800);
  assert.equal(t("0012345678"), "0012345678");
  assert.equal(t("person@example.com"), "person@example.com");
  assert.equal(t("An untranslated new entry"), "An untranslated new entry");
  const element = { type: "button", props: { children: "People" } };
  assert.equal(t(element), element);
});
test("every non-English catalog covers the full saved site corpus", () => {
  const source: string[] = JSON.parse(
    readFileSync("content/locales/source.json", "utf8"),
  );
  for (const { code } of languages.filter(
    (language) => language.code !== "en",
  )) {
    const catalog = JSON.parse(
      readFileSync(`content/locales/${code}.json`, "utf8"),
    );
    for (const key of source) {
      assert.ok(
        typeof catalog[key] === "string" && catalog[key].trim(),
        `${code}: missing ${key}`,
      );
      assert.doesNotMatch(
        catalog[key],
        /\[K\d+\]/,
        `${code}: batch marker leaked`,
      );
      const sourceSlots = [...key.matchAll(/\{\d+\}/g)].map((x) => x[0]).sort();
      const translatedSlots = [...catalog[key].matchAll(/\{\d+\}/g)]
        .map((x) => x[0])
        .sort();
      assert.deepEqual(
        translatedSlots,
        sourceSlots,
        `${code}: interpolation ${key}`,
      );
    }
  }
});
