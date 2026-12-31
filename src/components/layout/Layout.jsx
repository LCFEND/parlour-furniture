import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import VoiceDock from '../voice/VoiceDock.jsx';
import Footer from './Footer.jsx';
import Header from './Header.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <button type="button" className="skip-link" data-voice-ignore onClick={() => document.getElementById('main').focus()}>
        Skip to content
      </button>
      <Header key={pathname} />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<p className="loading">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <VoiceDock />
    </>
  );
}
