/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { Home } from './pages/Home';
import { Social } from './pages/Social';

/**
 * Two pages, so no router: navigation is plain `<a href>` and each page is
 * prerendered to its own HTML file. `path` is supplied by the server entry at
 * build time and read from the browser at runtime. Older URLs are redirected
 * in vercel.json.
 */
const social = ['/social', '/speaking', '/writing'];

export default function App({ path }: { path?: string }) {
  const route = path ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const normalised = route.replace(/\/+$/, '') || '/';

  /* A section link opened directly: the target only exists once React has drawn it. */
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      {social.includes(normalised) ? <Social /> : <Home />}
    </>
  );
}
