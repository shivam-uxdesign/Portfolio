// Warm a case study before it's tapped: the route's code and the page itself.
// A plain fetch (not <link rel=prefetch>, which iOS doesn't do) fills the HTTP cache,
// so the iframe's request becomes a quick revalidation instead of a full download.
const done = new Set<string>();

export const caseStudyUrl = (slug: string) => `/case-studies/${slug}/index.html?embed=1`;

export function prefetchCaseStudy(link: string) {
  const m = /^\/case-study\/([\w-]+)$/.exec(link);
  if (!m || done.has(m[1])) return;
  done.add(m[1]);
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return;
  void import('../app/pages/WorkCaseStudies').catch(() => {});
  void fetch(caseStudyUrl(m[1]), { credentials: 'same-origin', priority: 'low' } as RequestInit).catch(() => done.delete(m[1]));
}
