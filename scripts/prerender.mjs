/**
 * Prerender step.
 *
 * Runs after the client and SSR builds. Renders <App /> once per route to a
 * static HTML string, rewrites the head for that route, and writes one file per
 * page — so crawlers that don't execute JavaScript still receive the full page,
 * and each route carries its own title, description and canonical rather than
 * inheriting the front page's.
 *
 * Vercel checks the filesystem before applying the SPA rewrite in vercel.json,
 * so `dist/social.html` is what actually answers a request for /social.
 *
 * Fails loudly rather than silently shipping an empty shell or a page wearing
 * the wrong title — a soft failure here would be invisible and would quietly
 * undo the whole point of the step.
 */
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = resolve(root, 'dist/index.html');
const serverEntry = resolve(root, 'dist-ssr/entry-server.js');
const MARKER = '<div id="root"></div>';
const ORIGIN = 'https://sreeramvenugopal.com';

/**
 * `head` is omitted for the front page, which already owns every tag in
 * index.html. Any other route restates the handful that must not be inherited.
 */
const routes = [
  { path: '/', out: 'dist/index.html' },
  {
    path: '/social',
    out: 'dist/social.html',
    head: {
      title: 'Talks and posts — Sreeram Venugopal',
      description:
        'Talks, product clips, Instagram posts and essays by Sreeram Venugopal.',
      canonical: `${ORIGIN}/social`,
      card: 'home',
    },
  },
];

/**
 * Per-route structured data.
 *
 * Every route used to inherit index.html's graph wholesale, which meant seven
 * URLs each declaring themselves the ProfilePage for the front page, and seven
 * copies of one FAQPage and one ItemList. That contradicts each page's own
 * canonical and is a textbook duplicate signal — the likeliest reason the
 * supplements were not being indexed.
 *
 * Now the shared entities (Person, SciPhyLabs, WebSite) stay on every page,
 * because they are facts about the site rather than about the page, while the
 * page-specific blocks are swapped for one that says what this URL is.
 */
const crumb = (name, path) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
    { '@type': 'ListItem', position: 2, name, item: `${ORIGIN}${path}` },
  ],
});

const page = (path, name, description, extra = {}) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${ORIGIN}${path}#webpage`,
  url: `${ORIGIN}${path}`,
  name,
  description,
  isPartOf: { '@id': `${ORIGIN}/#website` },
  about: { '@id': `${ORIGIN}/#person` },
  primaryImageOfPage: { '@id': `${ORIGIN}${path}#primaryimage` },
  inLanguage: 'en-US',
  breadcrumb: crumb(name, path),
  ...extra,
});

const schemaFor = {
  '/social': [
    page('/social', 'Talks and posts',
      'Talks, product clips, Instagram posts and essays by Sreeram Venugopal.'),
  ],
};

/**
 * Blocks that belong to the front page alone. A supplement carrying these is
 * claiming to be the profile page, and repeating one FAQ across seven URLs is
 * how a site teaches a crawler to ignore its FAQ entirely.
 */
const HOME_ONLY = ['"@type": "ProfilePage"', '"@type": "FAQPage"', '"@type": "ItemList"'];

/** Drops the <script> block containing a given marker. */
const dropBlock = (html, marker) => {
  const at = html.indexOf(marker);
  if (at === -1) return html;
  const open = html.lastIndexOf('<script type="application/ld+json">', at);
  const close = html.indexOf('</script>', at) + '</script>'.length;
  if (open === -1 || close < open) return html;
  return html.slice(0, open) + html.slice(close);
};

if (!existsSync(serverEntry)) {
  console.error(`[prerender] SSR bundle missing at ${serverEntry}`);
  process.exit(1);
}

const { render } = await import(pathToFileURL(serverEntry).href);
const template = readFileSync(htmlPath, 'utf-8');

if (!template.includes(MARKER)) {
  console.error(`[prerender] could not find ${MARKER} in dist/index.html`);
  process.exit(1);
}

/**
 * Swaps the contents of a single tag, and fails the build if the tag it was
 * told to swap isn't there — a silent no-op would ship the wrong metadata.
 */
const swap = (html, pattern, replacement, label) => {
  if (!pattern.test(html)) {
    console.error(`[prerender] could not find ${label} in the template`);
    process.exit(1);
  }
  return html.replace(pattern, replacement);
};

for (const route of routes) {
  const appHtml = render(route.path);

  if (!appHtml || appHtml.length < 1000) {
    console.error(
      `[prerender] ${route.path} rendered suspiciously small (${appHtml?.length ?? 0} chars)`,
    );
    process.exit(1);
  }

  let html = template.replace(MARKER, `<div id="root">${appHtml}</div>`);

  if (route.head) {
    const { title, description, canonical } = route.head;
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

    html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`, '<title>');

    for (const attr of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
      html = swap(
        html,
        new RegExp(`<meta ${attr} content="[^"]*"`),
        `<meta ${attr} content="${esc(description)}"`,
        attr,
      );
    }

    for (const attr of ['property="og:title"', 'name="twitter:title"']) {
      html = swap(
        html,
        new RegExp(`<meta ${attr} content="[^"]*"`),
        `<meta ${attr} content="${esc(title)}"`,
        attr,
      );
    }

    html = swap(
      html,
      /<link rel="canonical" href="[^"]*"/,
      `<link rel="canonical" href="${canonical}"`,
      'canonical',
    );

    /*
     * Its own card. Seven URLs sharing one image is a duplicate signal and a
     * wasted impression — a card naming the page is what earns the click.
     */
    if (route.head.card) {
      const card = `${ORIGIN}/og/${route.head.card}.png`;
      for (const attr of ['property="og:image"', 'property="og:image:secure_url"', 'name="twitter:image"']) {
        html = swap(html, new RegExp(`<meta ${attr} content="[^"]*"`), `<meta ${attr} content="${card}"`, attr);
      }
      for (const attr of ['property="og:image:alt"', 'name="twitter:image:alt"']) {
        html = swap(html, new RegExp(`<meta ${attr} content="[^"]*"`), `<meta ${attr} content="${esc(title)}"`, attr);
      }
    }

    /* A supplement is an article, not somebody's profile. */
    html = swap(
      html,
      /<meta property="og:type" content="[^"]*"/,
      '<meta property="og:type" content="article"',
      'og:type',
    );

    /* Strip the front page's own blocks, then state what this URL is. */
    for (const marker of HOME_ONLY) html = dropBlock(html, marker);

    const blocks = schemaFor[route.path];
    if (!blocks) {
      console.error(`[prerender] no structured data defined for ${route.path}`);
      process.exit(1);
    }
    const injected = blocks
      .map((b) => `<script type="application/ld+json">\n${JSON.stringify(b, null, 2)}\n</script>`)
      .join('\n    ');
    html = html.replace('</head>', `  ${injected}\n  </head>`);

    for (const attr of ['property="og:url"', 'name="twitter:url"']) {
      html = swap(
        html,
        new RegExp(`<meta ${attr} content="[^"]*"`),
        `<meta ${attr} content="${canonical}"`,
        attr,
      );
    }
  }

  writeFileSync(resolve(root, route.out), html, 'utf-8');

  const kb = (Buffer.byteLength(appHtml, 'utf8') / 1024).toFixed(1);
  console.log(`[prerender] ${route.path} → ${route.out} (${kb} kB of markup)`);
}

// The SSR bundle is a build artefact only; it must never be deployed.
rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true });
