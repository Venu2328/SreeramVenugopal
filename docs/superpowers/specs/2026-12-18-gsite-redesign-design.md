# Google Site theme redesign — design

**Date:** 2026-12-18
**Status:** approved in chat, implementing

## Intent

Replace the newspaper design with the look of
https://sites.google.com/view/sreeramvenugopal and update the facts, so the site
presents: academically acclaimed author, Founder & CEO, cryptography
researcher, keynote speaker.

## Approaches

- **Rebuild in the Google Site layout (chosen).** Matches the requested theme.
  Most old components go away; git keeps them.
- Recolour the newspaper layout. Less work, but it is not the theme asked for.

## Theme

Roboto Serif for headings and body, Roboto for navigation and buttons.
Red `#980000`, white, band grey `#f2f2f2`, ink `#111`. Alternating full-width
bands, illustration beside text, square red buttons, round black social icons.

## Pages

- `/` intro, identity, ventures, research, books, speaking, achievements,
  GitHub, social teaser.
- `/social` video, reels, Instagram posts and essays in one compact page.
- `/ventures`, `/author`, `/research`, `/credentials` redirect to sections of
  `/`; `/speaking` and `/writing` redirect to `/social`.

## Content rules

- Neukee: Developer & CEO. SciPhyLabs: Founder.
- Books: computer science and physics, stated as being written. No cover.
- Research: cryptography and LLM watermarking with an IITK research team. No
  paper titles or findings that were not supplied.
- UDISE+ brief and figures removed from pages; PDFs stay at their URLs.
- Achievements come from certificates already in the repo. LinkedIn could not be
  read; add its items when a PDF export is supplied.

## GitHub and footer

- Repo list and contribution count are a snapshot in `src/data/github.ts`.
- Contribution snake loads from the profile repo's `output` branch, so it stays
  current. CSP gains `raw.githubusercontent.com` for images.
- Footer is `assets/footer.svg` from the profile repo. Its year line is drawn in
  HTML so it updates. CSP gains `data:` fonts for the embedded typefaces.

## Not doing

No commit, no deploy. Phone numbers are not published.

## Revisions after first review

- Favicon is the face crop used in the header; the green W files are set aside.
- The talk autoplays muted from 4:45 when it scrolls into view.
- Footer quote is now "Good Books and Good mentors are the same, they teach you
  that's beyond you", set in the artwork with the full DM Serif Display fonts.
- Achievements order: Stanford, Google, Microsoft, IIT Madras, Duke, Government
  of India, India STEM Foundation. Saylor certificates removed.
- Neukee and SciPhyLabs are two poster cards after the GitHub profile artwork
  (wave pattern, coral sun, turning line art, seal). The grass illustration sits
  in the research section.
