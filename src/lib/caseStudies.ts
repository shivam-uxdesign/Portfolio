// The finished case study pages in public/case-studies/<slug>/index.html.
// The skinned ones are shown through embed.html, a copy with the portfolio's skin
// built in (vite.config.ts → caseStudySkin). The rest have their own look and are
// shown as they are.
export const SKINNED = ['sales-case-card', 'design-kitchen'] as const;

export const isSkinned = (slug: string) => (SKINNED as readonly string[]).includes(slug);
export const caseStudyUrl = (slug: string) =>
  isSkinned(slug) ? `/case-studies/${slug}/embed.html` : `/case-studies/${slug}/index.html?embed=1`;
