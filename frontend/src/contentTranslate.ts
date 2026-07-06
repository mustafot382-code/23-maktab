import type { AdItem, Item, TestItem, TestResultItem } from "./types";

/** Barcha input kontent sayt tili bo'yicha tarjima qilinadi. */
export function testSkipsContentLocalization(_test: TestItem): boolean {
  return false;
}

const g =
  (tr: Map<string, string>) =>
  (value: unknown): string => {
    const key = String(value ?? "");
    if (!key) return "";
    return tr.get(key) ?? key;
  };

export function collectContentStrings(payload: {
  news: Item[];
  achievements: Item[];
  teachers: Item[];
  locationData: Record<string, string>;
  tests: TestItem[];
  categories: Item[];
  ads: AdItem[];
}): string[] {
  const out: string[] = [];
  const add = (value: unknown) => {
    const s = String(value ?? "");
    if (s) out.push(s);
  };

  for (const n of payload.news) {
    add(n.title);
    add(n.shortText);
    add(n.fullText);
    add(n.description);
    add((n as { name?: string }).name);
  }
  for (const a of payload.achievements) {
    add(a.name);
    add(a.description);
    add(a.shortText);
  }
  for (const t of payload.teachers) {
    add(t.firstName);
    add(t.lastName);
    add(t.middleName);
    add(t.subject);
    add(t.description);
  }
  for (const key of ["address", "phone", "email"] as const) {
    add(payload.locationData[key]);
  }
  for (const c of payload.categories) {
    add(c.name);
  }
  for (const test of payload.tests) {
    add(test.grade);
    add(test.subject);
    add(test.title);
    for (const q of test.questions || []) {
      add(q.text);
      for (const ans of q.answers || []) add(ans);
    }
  }
  for (const ad of payload.ads) {
    add(ad.title);
    add(ad.description);
  }

  return [...new Set(out)];
}

export function applyContentTranslations(
  tr: Map<string, string>,
  payload: {
    news: Item[];
    achievements: Item[];
    teachers: Item[];
    locationData: Record<string, string>;
    tests: TestItem[];
    categories: Item[];
    ads: AdItem[];
  }
): {
  news: Item[];
  achievements: Item[];
  teachers: Item[];
  locationData: Record<string, string>;
  tests: TestItem[];
  categories: Item[];
  ads: AdItem[];
} {
  const t = g(tr);

  const news = payload.news.map((n) => {
    const row = n as Item & { name?: string };
    return {
      ...n,
      title: t(n.title),
      shortText: t(n.shortText),
      fullText: t(n.fullText),
      description: t(n.description),
      ...(row.name !== undefined ? { name: t(row.name) } : {}),
    };
  });

  const achievements = payload.achievements.map((a) => ({
    ...a,
    name: t(a.name),
    description: t(a.description),
    shortText: t(a.shortText),
  }));

  const teachers = payload.teachers.map((row) => ({
    ...row,
    firstName: t(row.firstName),
    lastName: t(row.lastName),
    middleName: t(row.middleName),
    subject: t(row.subject),
    description: t(row.description),
  }));

  const locationData = { ...payload.locationData };
  for (const key of ["address", "phone", "email"] as const) {
    if (locationData[key] !== undefined) locationData[key] = t(locationData[key]);
  }

  const categories = payload.categories.map((c) => ({
    ...c,
    name: t(c.name),
  }));

  const tests = payload.tests.map((test) => {
    if (testSkipsContentLocalization(test)) {
      return { ...test };
    }
    return {
      ...test,
      grade: t(test.grade),
      subject: t(test.subject),
      title: t(test.title),
      questions: (test.questions || []).map((q) => ({
        ...q,
        text: t(q.text),
        answers: (q.answers || []).map((a) => t(a)),
      })),
    };
  });

  const ads = payload.ads.map((ad) => ({
    ...ad,
    title: t(ad.title),
    description: t(ad.description),
  }));

  return { news, achievements, teachers, locationData, tests, categories, ads };
}

export function mergeTranslatedTestsIntoResults(myResults: TestResultItem[], displayTests: TestItem[]): TestResultItem[] {
  const byId = new Map(displayTests.map((x) => [x._id, x]));
  return myResults.map((r) => ({
    ...r,
    test: r.test?._id ? byId.get(r.test._id) || r.test : r.test,
  }));
}
