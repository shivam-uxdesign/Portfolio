import { EmbeddedCaseStudy } from '../components/chrome/EmbeddedCaseStudy';

// The work case studies are finished pages of their own (public/case-studies);
// these routes show them inside the portfolio's chrome.
export const SalesCaseCardPage = () => <EmbeddedCaseStudy slug="sales-case-card" title="Sales Case Card case study" />;
export const DesignKitchenPage = () => <EmbeddedCaseStudy slug="design-kitchen" title="The design kitchen case study" />;
// Keppo Moto has its own dark look, so it isn't skinned (src/lib/caseStudies.ts).
export const KeppoMotoPage = () => <EmbeddedCaseStudy slug="keppo-moto" title="Keppo Moto case study" />;
// Keppo Journal, its sibling: its own light look (paper and marigold), so not skinned either.
export const KeppoJournalPage = () => <EmbeddedCaseStudy slug="keppo-journal" title="Keppo Journal case study" />;
