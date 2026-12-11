import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger, scrollToTarget } from '../lib/smooth-scroll';
import { prefersReducedMotion } from '../lib/motion';
import { WORK_ITEMS } from '../lib/work';
import { Loader } from '../components/kaos/loader';
import { Stage } from '../components/kaos/stage';
import { WorkGallery } from '../components/kaos/work-gallery';
import { ServicesMenu } from '../components/kaos/services-menu';
import { About } from '../components/kaos/about';
import { Journal } from '../components/kaos/journal';
import { More } from '../components/kaos/more';
import { Finale } from '../components/kaos/finale';

/** The loader plays once per visit; coming back from a post skips it. */
let loadedOnce = false;

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export default function Home(): React.ReactElement {
  const reduced = useMemo(prefersReducedMotion, []);
  const location = useLocation();
  const [live, setLive] = useState(loadedOnce);
  const [loading, setLoading] = useState(!loadedOnce);

  const tasks = useMemo(
    () => [
      () => (document.fonts ? document.fonts.ready : Promise.resolve()),
      () => import('../components/kaos/logo-3d'),
      () => preloadImage('/kaos/matcap.webp'),
      ...WORK_ITEMS.filter((w) => w.thumbnail)
        .slice(0, 4)
        .map((w) => () => preloadImage(w.thumbnail as string)),
    ],
    [],
  );

  const onReveal = useCallback(() => setLive(true), []);
  const onDone = useCallback(() => {
    loadedOnce = true;
    setLoading(false);
  }, []);

  // After the loader, measure everything once more and honour a #section link.
  useEffect(() => {
    if (loading) return undefined;
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (location.hash) scrollToTarget(location.hash, true);
    }, 60);
    return () => window.clearTimeout(id);
  }, [loading, location.hash]);

  return (
    <>
      {loading && <Loader tasks={tasks} onReveal={onReveal} onDone={onDone} />}
      <main id="main">
        <Stage live={live} reduced={reduced} />
        <WorkGallery reduced={reduced} />
        <ServicesMenu reduced={reduced} />
        <About reduced={reduced} />
        <Journal />
        <More reduced={reduced} />
      </main>
      <Finale reduced={reduced} />
    </>
  );
}
