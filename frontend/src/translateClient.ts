import { API } from "./constants";
import type { Language } from "./i18n";

const cache = new Map<string, string>();

const cacheKey = (lang: Language, text: string) => `${lang}::${text}`;

export async function translateBatch(texts: string[], lang: Language): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const unique = [...new Set(texts.map((t) => String(t || "")))];
  if (!unique.length || lang === "uz") {
    unique.forEach((t) => result.set(t, t));
    return result;
  }

  const pending: string[] = [];
  unique.forEach((text) => {
    const k = cacheKey(lang, text);
    if (cache.has(k)) result.set(text, cache.get(k) || text);
    else pending.push(text);
  });

  if (pending.length) {
    try {
      const res = await fetch(`${API}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: lang, texts: pending }),
      });
      const data = res.ok ? await res.json().catch(() => ({})) : {};
      const list = Array.isArray(data?.translations) ? data.translations : [];
      pending.forEach((text, i) => {
        const translated = String(list[i] || text);
        cache.set(cacheKey(lang, text), translated);
        result.set(text, translated);
      });
    } catch {
      pending.forEach((text) => {
        result.set(text, text);
      });
    }
  }

  unique.forEach((text) => {
    if (!result.has(text)) result.set(text, text);
  });

  return result;
}
