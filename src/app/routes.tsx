import { createBrowserRouter, Navigate, useLocation } from 'react-router';
import { RootLayout } from './components/RootLayout';
import { ErrorPage } from './pages/ErrorPage';
import { SheetHome as Home } from './pages/SheetHome';

// Every page but Home loads on demand, so the first visit downloads only what Home needs.
type Mod = Record<string, React.ComponentType>;
const page = (load: () => Promise<unknown>, name: string) => async () => ({ Component: ((await load()) as Mod)[name] });

// An old address: go to its new page, keeping ?v=tldr and the like.
function Moved({ to }: { to: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={to + search + hash} replace />;
}

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/',
        Component: Home,
      },
      {
        // Placeholder case study, replaced by the real one.
        path: '/case-study/bm-dashboard',
        element: <Moved to="/case-study/sales-case-card" />,
      },
      {
        // Placeholder case study, replaced by the real one.
        path: '/case-study/design-system',
        element: <Moved to="/case-study/design-kitchen" />,
      },
      {
        // Placeholder case study, replaced by the real one.
        path: '/case-study/mobile-app',
        element: <Moved to="/case-study/design-kitchen" />,
      },
      // The three tool case studies and their overview became one: the design kitchen.
      ...['rupyy-design-system', 'journey-studio', 'design-kit', 'illustration-studio'].map(slug => ({
        path: `/case-study/${slug}`,
        element: <Moved to="/case-study/design-kitchen" />,
      })),
      { path: '/case-study/sales-case-card', lazy: page(() => import('./pages/WorkCaseStudies'), 'SalesCaseCardPage') },
      { path: '/case-study/design-kitchen', lazy: page(() => import('./pages/WorkCaseStudies'), 'DesignKitchenPage') },
      { path: '/case-study/keppo-moto', lazy: page(() => import('./pages/WorkCaseStudies'), 'KeppoMotoPage') },
      { path: '/case-study/keppo-journal', lazy: page(() => import('./pages/WorkCaseStudies'), 'KeppoJournalPage') },
      {
        path: '/comics',
        lazy: page(() => import('./pages/ComicsPage'), 'ComicsPage'),
      },
      {
        path: '/drawings',
        lazy: page(() => import('./pages/DrawingsPage'), 'DrawingsPage'),
      },
      {
        path: '/cool-stuff',
        lazy: page(() => import('./pages/CoolStuffPage'), 'CoolStuffPage'),
      },
      {
        path: '/music',
        lazy: page(() => import('./pages/MusicPage'), 'MusicPage'),
      },
      {
        path: '/movies',
        lazy: page(() => import('./pages/MoviesPage'), 'MoviesPage'),
      },
      {
        path: '/books',
        lazy: page(() => import('./pages/BooksPage'), 'BooksPage'),
      },
      {
        path: '/stack',
        lazy: page(() => import('./pages/StackPage'), 'StackPage'),
      },
      {
        path: '/play/whatiswrongwithin',
        lazy: page(() => import('./pages/WhatiswrongwithinPage'), 'WhatiswrongwithinPage'),
      },
      {
        // Replaced by Keppo Journal.
        path: '/play/whatshouldieat',
        element: <Navigate to="/case-study/keppo-journal" replace />,
      },
      {
        path: '*',
        Component: ErrorPage,
      },
    ],
  },
]);
