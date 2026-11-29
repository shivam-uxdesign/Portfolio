import { EmbeddedCaseStudy } from '../components/chrome/EmbeddedCaseStudy';

// The work case studies are finished pages of their own (public/case-studies);
// these routes show them inside the portfolio's chrome.
export const SalesCaseCardPage = () => <EmbeddedCaseStudy slug="sales-case-card" title="Sales Case Card case study" />;
export const DesignKitchenPage = () => <EmbeddedCaseStudy slug="design-kitchen" title="The design kitchen case study" />;
// Keppo Moto has its own dark look, so it opts out of the shared skin.
export const KeppoMotoPage = () => <EmbeddedCaseStudy slug="keppo-moto" title="Keppo Moto case study" skin={false} />;
// Keppo Journal, its sibling: its own light look (paper and marigold), so it opts out too.
export const KeppoJournalPage = () => <EmbeddedCaseStudy slug="keppo-journal" title="Keppo Journal case study" skin={false} />;
