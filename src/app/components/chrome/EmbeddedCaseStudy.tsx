import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { site, useSite } from '../../../lib/site';
import { PAL } from '../hats/hatsData';
import { pageScroll } from '../../../lib/pageScroll';
import { caseStudyUrl } from '../../../lib/caseStudies';

// A finished case study page (public/case-studies/<slug>/index.html), shown
// whole inside the portfolio. Same origin, so the portfolio can:
//  - theme it: the skinned pages come as embed.html with the skin built in
//    (src/case-studies/skin.css); the shell adds the worn hat's colours,
//  - drive the page's own Full / TL;DR switch from the bar (and follow it back),
//  - turn the page's links to other case studies into in-app navigation.
const READ_MODE = (doc: Document): 'full' | 'tldr' => {
  const m = doc.documentElement.getAttribute('data-mode');
  if (m === 'tldr' || m === 'full') return m;
  const t = doc.getElementById('tldr');
  return t && !t.hidden ? 'tldr' : 'full';
};
function setMode(doc: Document, m: 'full' | 'tldr') {
  if (READ_MODE(doc) === m) return;
  const btn = doc.querySelector<HTMLElement>(`[data-tlm="${m}"]`) ?? doc.querySelector<HTMLElement>(`.modebar [data-mode="${m}"]`);
  if (btn) btn.click();
  else doc.defaultView!.location.hash = m === 'tldr' ? 'tldr' : '';
  doc.defaultView?.scrollTo(0, 0);
}

// The worn hat's colours and the portfolio's background, onto the case study's <html>.
// False while the frame still holds its placeholder about:blank document.
function themeFrame(frame: HTMLIFrameElement | null): boolean {
  const doc = frame?.contentDocument, el = doc?.documentElement;
  if (!frame || !el || !doc.URL.includes('/case-studies/')) return false;
  const h = site.get().hat;
  el.style.setProperty('--site-bg', getComputedStyle(frame).getPropertyValue('--background').trim() || '#fff');
  el.style.setProperty('--site-primary', PAL[h].accent);
  el.style.setProperty('--site-ink', PAL[h].ink);
  return true;
}

export function EmbeddedCaseStudy({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const navigate = useNavigate();
  const tldr = useSite(s => s.tldr);
  const hat = useSite(s => s.hat);
  const [loaded, setLoaded] = useState(false);

  // Theme into the page: on every hat change, and as soon as the page's document exists,
  // so highlights paint in the hat's colour from the start, not only after every image has loaded.
  useEffect(() => { themeFrame(ref.current); }, [hat]);
  useEffect(() => {
    let raf = 0;
    const watch = () => { if (!themeFrame(ref.current)) raf = requestAnimationFrame(watch); };
    raf = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(raf);
  }, [slug]);

  // Bar → page.
  useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (doc?.readyState === 'complete') setMode(doc, tldr ? 'tldr' : 'full');
  }, [tldr]);

  const onLoad = () => {
    const frame = ref.current, doc = frame?.contentDocument, win = frame?.contentWindow;
    if (!frame || !doc || !win) return;
    setLoaded(true);
    themeFrame(frame); // in case the early pass didn't get there
    // Links: other pages of this site navigate the app; outside links open a tab.
    doc.addEventListener('click', e => {
      const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('/') && !href.startsWith('//')) { e.preventDefault(); navigate(href); }
      else if (/^https?:/.test(href)) a.target = '_blank';
    }, true);
    // Scroll position → the shell (the header's frosted band and the progress line).
    const report = () => {
      const el = doc.scrollingElement ?? doc.documentElement;
      const max = Math.max(1, el.scrollHeight - el.clientHeight);
      pageScroll.set(el.scrollTop, Math.min(1, el.scrollTop / max));
    };
    win.addEventListener('scroll', report, { passive: true });
    win.addEventListener('resize', report, { passive: true });
    report();
    // Page → bar (its own "Read the full story" etc.).
    const sync = () => site.set({ tldr: READ_MODE(doc) === 'tldr' });
    new MutationObserver(sync).observe(doc.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-mode', 'hidden'] });
    if (site.get().tldr) setMode(doc, 'tldr'); else sync();
  };

  // The frame is see-through until the page paints its own background over this,
  // so a slow connection shows "loading", never a blank white screen.
  return (
    <>
      {!loaded && (
        <div className="pc-loading" role="status">
          <span className="pc-loading-title">{title.replace(/ case study$/, '')}</span>
          <span className="pc-loading-bar" aria-hidden="true" />
          <span className="sr-only">Loading</span>
        </div>
      )}
      <iframe
        ref={ref}
        className="pc-frame"
        src={caseStudyUrl(slug)}
        title={title}
        onLoad={onLoad}
      />
    </>
  );
}
