export const languages = [
  { code: "en", name: "English", native: "English" },
  { code: "de", name: "German", native: "Deutsch" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "ru", name: "Russian", native: "Русский" },
  { code: "he", name: "Hebrew (Israel)", native: "עברית" },
  { code: "zh-CN", name: "Chinese (Simplified)", native: "简体中文" },
  { code: "fr", name: "French", native: "Français" },
  { code: "ja", name: "Japanese", native: "日本語" },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "ko", name: "Korean", native: "한국어" },
] as const;
export type Locale = (typeof languages)[number]["code"];
export type Catalog = Record<string, string>;
export const localeCookie = "trek-language";
export function validLocale(value: unknown): Locale {
  return languages.find((language) => language.code === value)?.code ?? "en";
}
const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function createTranslator(catalog: Catalog = {}) {
  const folded = new Map(
    Object.entries(catalog).map(([key, value]) => [key.toLowerCase(), value]),
  );
  const patterns = Object.entries(catalog)
    .filter(([key]) => /\{\d+\}/.test(key))
    .map(([key, value]) => ({
      regex: new RegExp(
        "^" +
          key
            .split(/(\{\d+\})/)
            .map((part) => (/^\{\d+\}$/.test(part) ? "(.+?)" : escape(part)))
            .join("") +
          "$",
      ),
      slots: [...key.matchAll(/\{(\d+)\}/g)].map((match) => match[1]),
      value,
    }));
  function translate<T>(value: T): T {
    if (Array.isArray(value)) return value.map((item) => translate(item)) as T;
    if (typeof value !== "string" || !value.trim()) return value;
    const key = normalize(value);
    let result = catalog[key] ?? folded.get(key.toLowerCase());
    if (!result) {
      for (const pattern of patterns) {
        const match = pattern.regex.exec(key);
        if (match) {
          result = pattern.value.replace(/\{(\d+)\}/g, (token, slot) => {
            const index = pattern.slots.indexOf(slot);
            return index < 0 ? token : String(translate(match[index + 1]));
          });
          break;
        }
      }
    }
    return (
      result === undefined
        ? value
        : `${value.match(/^\s*/)?.[0] ?? ""}${result}${value.match(/\s*$/)?.[0] ?? ""}`
    ) as T;
  }
  return translate;
}
export async function loadCatalog(locale: Locale): Promise<Catalog> {
  switch (locale) {
    case "de":
      return (await import("@/content/locales/de.json")).default;
    case "es":
      return (await import("@/content/locales/es.json")).default;
    case "ru":
      return (await import("@/content/locales/ru.json")).default;
    case "he":
      return (await import("@/content/locales/he.json")).default;
    case "zh-CN":
      return (await import("@/content/locales/zh-CN.json")).default;
    case "fr":
      return (await import("@/content/locales/fr.json")).default;
    case "ja":
      return (await import("@/content/locales/ja.json")).default;
    case "pt":
      return (await import("@/content/locales/pt.json")).default;
    case "ko":
      return (await import("@/content/locales/ko.json")).default;
    default:
      return {};
  }
}
