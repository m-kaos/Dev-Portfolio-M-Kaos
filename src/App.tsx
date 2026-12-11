import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { ScrollToTop } from './components/ScrollToTop';
import { SiteHeader } from './components/kaos/site-header';
import { Cursor } from './components/kaos/cursor';
import { ScrollRail } from './components/kaos/scroll-rail';
import { QuickDM } from './components/kaos/quick-dm';
import { startSmoothScroll } from './lib/smooth-scroll';
import { UI } from './translations/ui';
import Home from './pages/home';

const CardPage = lazy(() => import('./pages/card'));
const BlogIndex = lazy(() => import('./pages/blog-index'));
const BlogPostPage = lazy(() => import('./pages/blog-post'));
const WorkAdmin = lazy(() => import('./components/WorkAdmin'));

function Chrome() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  const admin = pathname.startsWith('/admin');
  if (admin) return null;
  return (
    <>
      <a
        href="#main"
        className="k-chip fixed left-3 top-3 z-[400] -translate-y-24 focus:translate-y-0"
      >
        {UI[language].skipLink}
      </a>
      {pathname !== '/card' && <SiteHeader />}
      {pathname !== '/card' && <ScrollRail />}
      <Cursor />
      <QuickDM />
    </>
  );
}

function AppContent() {
  useEffect(() => {
    startSmoothScroll();
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <Chrome />
      <Suspense fallback={<div className="min-h-[100svh] bg-canvas" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/card" element={<CardPage />} />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/admin/work" element={<WorkAdmin />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
