/**
 * PandaGuide: a plush panda that hops in from a corner of the screen as you
 * scroll, and says a few short lines in a speech bubble.
 *
 * One file. No dependencies beyond React 18+ (it uses the browser's own Web
 * Animations API, so there is no GSAP or motion import), the CSS is bundled
 * below, and it is safe to prerender: nothing touches `window` until the page
 * is in the browser.
 *
 * ── Use it ──────────────────────────────────────────────────────────────────
 *
 *   import PandaGuide from './components/PandaGuide';
 *
 *   <PandaGuide
 *     from="bl"                               // hops in from bottom-left ("br" = bottom-right)
 *     lines={[
 *       "Hi, I'm Sreeram's panda.",
 *       "Scroll down and I'll point things out.",
 *     ]}
 *   />
 *
 *   // With a button under the bubbles:
 *   <PandaGuide from="br" lines={["Want to talk?"]} action={{ label: 'Say hello', href: '#contact' }} />
 *
 * Drop it between sections: it is an ordinary row in the layout (panda on the
 * left, bubbles beside it), so it never covers anything. Use "bl" and "br" in
 * turn down the page so it keeps arriving from different corners.
 *
 * ── Colours ─────────────────────────────────────────────────────────────────
 *
 * Set these on any parent (or in :root) to match the site:
 *   --pg-accent   the antenna's star and the button   (default: #980000)
 *   --pg-ink      bubble text, nose and mouth          (default: #111)
 * Pass `onDark` when the panda sits on a dark background: it adds a hairline of
 * light round the black ears so they don't vanish.
 *
 * ── What it does ────────────────────────────────────────────────────────────
 *
 *   - Hops in from the chosen corner when it scrolls into view, lands with a squash.
 *   - Typing dots, then each bubble pops in, like a chat.
 *   - Its eyes follow the mouse; it blinks, floats and wiggles its antenna.
 *   - Click it and it hops, squints and lifts its arms.
 *   - Reduced-motion users, and no-JS visitors, just get the panda and every
 *     line, still. Weak devices (few cores, little memory, data-saver) get a
 *     quick pop instead of the long hop.
 */
import { useEffect, useId, useRef } from 'react';

export type PandaCorner = 'bl' | 'br';
export type PandaAction = { label: string; href: string };

type Props = {
  lines: readonly string[];
  from?: PandaCorner;
  action?: PandaAction;
  /** Seconds to wait after it scrolls into view. */
  delay?: number;
  /** Width of the panda in px. */
  size?: number;
  /** Add a faint light rim so the black ears read on a dark background. */
  onDark?: boolean;
  className?: string;
};

const SPARK = 'M50 0c4 30 16 42 50 50-34 8-46 20-50 50-4-30-16-42-50-50C34 42 46 30 50 0Z';
const INK = '#1b1220';

/* ── Where the eyes look ─────────────────────────────────────────────────────
 * One pointer listener shared by every panda on the page. Reads first, writes
 * after, so a dozen pandas cost one layout pass. With no mouse (touch, or the
 * pointer has left) the panda glances toward its speech bubble. */
type Sub = { el: Element; set: (x: number, y: number) => void };
const subs = new Set<Sub>();
let px = Number.NaN;
let py = Number.NaN;
let raf = 0;
let settle = 0;
let bound = false;

function paint() {
  raf = 0;
  const h = window.innerHeight;
  const moves: [Sub, number, number][] = [];
  subs.forEach((s) => {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -60 || r.top > h + 60) return;
    if (Number.isNaN(px)) return void moves.push([s, 0.7, 0.05]);
    const dx = px - (r.left + r.width / 2);
    const dy = py - (r.top + r.height * 0.58);
    const d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260);
    moves.push([s, (dx / d) * k, (dy / d) * k]);
  });
  moves.forEach(([s, x, y]) => s.set(x, y));
}
const kick = () => {
  if (!raf) raf = requestAnimationFrame(paint);
};
const onMove = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return;
  px = e.clientX;
  py = e.clientY;
  kick();
};
const onLeave = () => {
  px = Number.NaN;
  kick();
};
const onScroll = () => {
  window.clearTimeout(settle);
  settle = window.setTimeout(kick, 140);
};
function watchGaze(el: Element, set: Sub['set']) {
  const sub: Sub = { el, set };
  subs.add(sub);
  if (!bound) {
    bound = true;
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  kick();
  return () => {
    subs.delete(sub);
    if (!subs.size && bound) {
      bound = false;
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    }
  };
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Few cores, little memory or data-saver: skip the long hop, just pop in. */
function isWeakDevice() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    (n.hardwareConcurrency && n.hardwareConcurrency < 4) ||
    (n.deviceMemory && n.deviceMemory < 4) ||
    n.connection?.saveData === true
  );
}

const POP = 'cubic-bezier(.34,1.56,.64,1)';

/** A small hop, for when it says something or is poked. */
function hop(el: HTMLElement | null, lift = 6) {
  el?.animate(
    [{ transform: 'translateY(0)' }, { transform: `translateY(${-lift}px)`, offset: 0.5, easing: 'ease-out' }, { transform: 'translateY(0)' }],
    { duration: 260, easing: 'ease-in' },
  );
}

/* ── The panda ───────────────────────────────────────────────────────────────
 * Drawn flat, then given a plush finish by two SVG filters on groups that never
 * move: one roughs up the silhouette so the edge looks furry, the other lays
 * faint strands of hair over the fur. The antenna is its own layer so wiggling
 * it repaints nothing. */
function Panda({ size }: { size: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const h = Math.round(size * 1.12);
  const blink = `${(Array.from(uid).reduce((a, c) => a + c.charCodeAt(0), 0) % 40) / 10}s`;

  return (
    <span className="pg-float" style={{ width: size, height: h, ['--pg-blink' as string]: blink }}>
      <span aria-hidden="true" className="pg-halo" />

      <span aria-hidden="true" className="pg-antenna">
        <svg viewBox="0 0 100 112" width={size} height={h} style={{ display: 'block', overflow: 'visible' }}>
          <path d="M50 40 C50 27 54 19 62 15" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <g transform="translate(55 8) scale(0.14)">
            <path d={SPARK} style={{ fill: 'var(--pg-accent, #980000)' }} stroke={INK} strokeWidth="9" strokeLinejoin="round" />
          </g>
        </svg>
      </span>

      <svg viewBox="0 0 100 112" width={size} height={h} aria-hidden="true" className="pg-body">
        <defs>
          <radialGradient id={`b${uid}`} cx="0.36" cy="0.28" r="0.88">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.52" stopColor="#f7f4fb" />
            <stop offset="0.86" stopColor="#ece8f4" />
            <stop offset="1" stopColor="#ddd6ea" />
          </radialGradient>
          <linearGradient id={`h${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`s${uid}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.55" stopColor="#7a5fa6" stopOpacity="0" />
            <stop offset="1" stopColor="#7a5fa6" stopOpacity="0.14" />
          </radialGradient>

          <filter id={`fw${uid}`} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves="2" seed="4" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="shape" />
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.34" numOctaves="2" seed="11" result="hair" />
            <feColorMatrix in="hair" type="matrix" values="0 0 0 0 0.56  0 0 0 0 0.5  0 0 0 0 0.72  0.95 0 0 0 -0.44" result="strands" />
            <feComposite in="strands" in2="shape" operator="in" result="hairOnFur" />
            <feMerge>
              <feMergeNode in="shape" />
              <feMergeNode in="hairOnFur" />
            </feMerge>
          </filter>
          <filter id={`fd${uid}`} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves="2" seed="7" result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="shape" />
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.34" numOctaves="2" seed="23" result="hair" />
            <feColorMatrix in="hair" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.8  0 0 0 0 1  1.0 0 0 0 -0.46" result="sheen" />
            <feComposite in="sheen" in2="shape" operator="in" result="sheenOnFur" />
            <feMerge>
              <feMergeNode in="shape" />
              <feMergeNode in="sheenOnFur" />
            </feMerge>
          </filter>
        </defs>

        {/* Ears and feet, behind the body. */}
        <g filter={`url(#fd${uid})`}>
          <circle cx="26.5" cy="41" r="11.5" fill={INK} />
          <circle cx="73.5" cy="41" r="11.5" fill={INK} />
          <circle cx="27.5" cy="42.2" r="5.6" fill="#4a3159" />
          <circle cx="72.5" cy="42.2" r="5.6" fill="#4a3159" />
          <ellipse cx="35" cy="100" rx="9.5" ry="6.4" fill={INK} />
          <ellipse cx="65" cy="100" rx="9.5" ry="6.4" fill={INK} />
        </g>

        {/* Body, shaded toward the edge so it reads as stuffed. */}
        <g filter={`url(#fw${uid})`}>
          <circle cx="50" cy="68" r="33.5" fill={`url(#b${uid})`} />
          <circle cx="50" cy="68" r="33.5" fill={`url(#s${uid})`} />
        </g>
        <ellipse cx="37" cy="48" rx="13.5" ry="7" transform="rotate(-30 37 48)" fill={`url(#h${uid})`} />

        {/* Arms, in front. They lift when it is poked. */}
        <g filter={`url(#fd${uid})`}>
          <g className="pg-arm pg-arm-l">
            <ellipse cx="19.5" cy="79" rx="6.6" ry="10.4" transform="rotate(16 19.5 79)" fill={INK} />
          </g>
          <g className="pg-arm pg-arm-r">
            <ellipse cx="80.5" cy="79" rx="6.6" ry="10.4" transform="rotate(-16 80.5 79)" fill={INK} />
          </g>
        </g>

        <g className="pg-face">
          <ellipse cx="29" cy="80" rx="5.2" ry="3.2" fill="#ff9db4" opacity="0.55" />
          <ellipse cx="71" cy="80" rx="5.2" ry="3.2" fill="#ff9db4" opacity="0.55" />
          <ellipse cx="36.5" cy="67.5" rx="7.6" ry="10.2" transform="rotate(24 36.5 67.5)" fill="#2c1838" />
          <ellipse cx="63.5" cy="67.5" rx="7.6" ry="10.2" transform="rotate(-24 63.5 67.5)" fill="#2c1838" />
          <g className="pg-eyes">
            <g className="pg-eye">
              <ellipse cx="38" cy="69" rx="3.6" ry="4.5" fill="#0b0310" />
              <circle cx="39.3" cy="67.2" r="1.5" fill="#fff" />
              <circle cx="36.9" cy="70.6" r="0.75" fill="#fff" opacity="0.85" />
            </g>
            <g className="pg-eye">
              <ellipse cx="62" cy="69" rx="3.6" ry="4.5" fill="#0b0310" />
              <circle cx="63.3" cy="67.2" r="1.5" fill="#fff" />
              <circle cx="60.9" cy="70.6" r="0.75" fill="#fff" opacity="0.85" />
            </g>
          </g>
          <path d="M45.6 75.6 Q50 73.6 54.4 75.6 Q54.2 79 50 80.8 Q45.8 79 45.6 75.6Z" fill={INK} />
          <ellipse cx="48.6" cy="75.9" rx="1.7" ry="0.8" fill="#fff" opacity="0.45" />
          <path
            className="pg-smile"
            d="M44.2 83 Q47.2 86.6 50 82.4 Q52.8 86.6 55.8 83"
            fill="none"
            stroke={INK}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
      <span aria-hidden="true" className="pg-ground" />
    </span>
  );
}

/* ── The stop ────────────────────────────────────────────────────────────────
 * Space for every line is reserved up front, so nothing shifts when a line
 * arrives. */
export default function PandaGuide({ lines, from = 'bl', action, delay = 0, size = 72, onDark = false, className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const happy = useRef(0);
  const key = lines.join('\n');

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const one = (s: string) => el.querySelector<HTMLElement>(`[data-p="${s}"]`)!;
    const many = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(`[data-p="${s}"]`));
    const mascot = one('mascot');
    const xEl = one('x');
    const yEl = one('y');
    const squash = one('squash');
    const bubbles = many('bubble');
    const typing = many('dots');
    const chip = el.querySelector<HTMLElement>('[data-p="chip"]');

    if (reducedMotion()) {
      el.classList.remove('pg-pre');
      return;
    }

    const texts = key.split('\n');
    const hidden = [mascot, ...bubbles, ...typing, ...(chip ? [chip] : [])];
    hidden.forEach((n) => {
      n.style.opacity = '0';
      n.style.visibility = 'hidden';
    });
    el.classList.remove('pg-pre');

    let dead = false;
    const anims: Animation[] = [];
    const timers: number[] = [];
    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        timers.push(window.setTimeout(res, ms));
      });
    const show = (n: HTMLElement) => {
      n.style.visibility = 'visible';
      n.style.opacity = '1';
    };
    const play = (n: HTMLElement, kf: Keyframe[], o: KeyframeAnimationOptions) => {
      const a = n.animate(kf, { fill: 'backwards', ...o });
      anims.push(a);
      return a;
    };

    const flyIn = () => {
      show(mascot);
      const r = mascot.getBoundingClientRect();
      const dx = (from === 'bl' ? -24 : window.innerWidth + 24) - (r.left + r.width / 2);
      const dy = window.innerHeight + 30 - (r.top + r.height / 2);
      const spin = from === 'bl' ? -60 : 60;
      const out = 'cubic-bezier(.215,.61,.355,1)';
      const fall = 'cubic-bezier(.55,.06,.68,.19)';
      play(xEl, [{ transform: `translateX(${dx}px) scale(.3) rotate(${spin}deg)` }, { transform: 'none' }], { duration: 1000, easing: out });
      play(
        yEl,
        [
          { transform: `translateY(${dy}px)`, offset: 0, easing: out },
          { transform: 'translateY(-34px)', offset: 0.56, easing: fall },
          { transform: 'translateY(0)', offset: 0.72, easing: out },
          { transform: 'translateY(-9px)', offset: 0.84, easing: fall },
          { transform: 'translateY(0)', offset: 0.92, easing: out },
          { transform: 'translateY(-2px)', offset: 0.96, easing: fall },
          { transform: 'translateY(0)', offset: 1 },
        ],
        { duration: 1120 },
      );
      play(
        squash,
        [
          { transform: 'scale(1,1)' },
          { transform: 'scale(1.16,.8)', offset: 0.12 },
          { transform: 'scale(.96,1.05)', offset: 0.45 },
          { transform: 'scale(1,1)' },
        ],
        { duration: 760, delay: 790, easing: 'ease-out' },
      );
      return 900;
    };

    const popIn = () => {
      show(mascot);
      play(mascot, [{ opacity: 0, transform: 'translateY(18px) scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: POP });
      return 280;
    };

    const run = async () => {
      if (delay) await sleep(delay * 1000);
      if (dead) return;
      const calm = isWeakDevice();
      await sleep(calm ? popIn() : flyIn());
      for (let i = 0; i < bubbles.length; i++) {
        if (dead) return;
        const think = Math.min(1050, 400 + (texts[i]?.length ?? 40) * 9) * (calm ? 0.5 : 1);
        show(typing[i]);
        play(typing[i], [{ opacity: 0, transform: 'scale(.5)', transformOrigin: '0% 50%' }, { opacity: 1, transform: 'none', transformOrigin: '0% 50%' }], { duration: 220, easing: POP });
        await sleep(220 + think);
        if (dead) return;
        play(typing[i], [{ opacity: 1 }, { opacity: 0, transform: 'scale(.6)' }], { duration: 120, easing: 'ease-in' });
        timers.push(window.setTimeout(() => (typing[i].style.visibility = 'hidden'), 120));
        show(bubbles[i]);
        play(bubbles[i], [{ opacity: 0, transform: 'scale(.55) translateX(-8px)', transformOrigin: '0% 60%' }, { opacity: 1, transform: 'none', transformOrigin: '0% 60%' }], { duration: 500, easing: POP });
        hop(squash, 5);
        await sleep(560);
      }
      if (chip && !dead) {
        show(chip);
        play(chip, [{ opacity: 0, transform: 'translateY(8px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: POP });
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        void run();
      },
      { rootMargin: '0px 0px -14% 0px', threshold: 0.35 },
    );
    io.observe(el);

    return () => {
      dead = true;
      io.disconnect();
      anims.forEach((a) => a.cancel());
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [from, delay, key]);

  /* Eyes follow the pointer. */
  useEffect(() => {
    const m = root.current?.querySelector<HTMLElement>('[data-p="mascot"]');
    if (!m || reducedMotion()) return;
    return watchGaze(m, (x, y) => {
      m.style.setProperty('--gx', (x * 2.3).toFixed(2));
      m.style.setProperty('--gy', (y * 1.9).toFixed(2));
    });
  }, []);

  const poke = () => {
    const el = root.current;
    if (!el || reducedMotion()) return;
    hop(el.querySelector<HTMLElement>('[data-p="squash"]'), 12);
    el.classList.add('is-happy');
    window.clearTimeout(happy.current);
    happy.current = window.setTimeout(() => el.classList.remove('is-happy'), 1100);
  };

  const h = Math.round(size * 1.12);
  return (
    <div ref={root} role="note" aria-label="A note from the panda" className={`pg pg-pre${onDark ? ' pg-dark' : ''} ${className}`.trim()}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div data-p="mascot" className="pg-mascot" onClick={poke} style={{ width: size, height: h }}>
        <div data-p="x">
          <div data-p="y">
            <div data-p="squash">
              <Panda size={size} />
            </div>
          </div>
        </div>
      </div>
      <div className="pg-say">
        {lines.map((line) => (
          <div key={line} className="pg-line">
            <span data-p="dots" aria-hidden="true" className="pg-dots">
              <i className="pg-dot" />
              <i className="pg-dot" />
              <i className="pg-dot" />
            </span>
            <p data-p="bubble" className="pg-bubble">
              {line}
            </p>
          </div>
        ))}
        {action && (
          <a data-p="chip" href={action.href} className="pg-chip">
            {action.label}
          </a>
        )}
      </div>
    </div>
  );
}

/* ── Styles ──────────────────────────────────────────────────────────────────
 * Everything idle is transform-only. Rendered inside the component so the file
 * stands alone; browsers de-duplicate identical rules, so several pandas on one
 * page cost nothing extra. */
const CSS = `
.pg{display:flex;align-items:flex-start;gap:.75rem;margin-block:1.5rem;padding-bottom:.5rem;color:var(--pg-ink,#111)}
.pg-mascot{position:relative;z-index:1;flex:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pg-mascot [data-p="squash"]{transform-origin:50% 100%}
.pg-say{display:flex;min-width:0;flex-direction:column;align-items:flex-start;gap:.5rem;padding-top:.4rem}
.pg-line{position:relative;display:grid}
.pg-bubble{justify-self:start;max-width:min(34rem,calc(100vw - 7rem));margin:0;padding:.6rem 1rem;border:1px solid rgb(0 0 0/.1);border-radius:1.4rem;background:#fff;color:var(--pg-ink,#111);font-size:1rem;font-weight:500;line-height:1.4;box-shadow:0 12px 26px -18px rgb(0 0 0/.5)}
.pg-dots{position:absolute;left:0;top:0;display:inline-flex;height:2.5rem;align-items:center;gap:.25rem;padding:0 1rem;border:1px solid rgb(0 0 0/.1);border-radius:999px;background:#fff;box-shadow:0 12px 26px -18px rgb(0 0 0/.5);opacity:0;visibility:hidden}
.pg-dot{width:6px;height:6px;border-radius:50%;background:rgb(0 0 0/.65);animation:pg-dot 1s infinite ease-in-out}
.pg-dot:nth-child(2){animation-delay:.14s}
.pg-dot:nth-child(3){animation-delay:.28s}
@keyframes pg-dot{0%,60%,100%{transform:translateY(0);opacity:.35}30%{transform:translateY(-4px);opacity:1}}
.pg-chip{display:inline-flex;align-items:center;padding:.55rem 1.05rem;border-radius:999px;background:var(--pg-accent,#980000);color:#fff;font-weight:700;font-size:.95rem;text-decoration:none;box-shadow:0 12px 24px -16px rgb(0 0 0/.6);transition:transform .3s cubic-bezier(.34,1.56,.64,1)}
.pg-chip:hover{transform:translateY(-2px) scale(1.04);color:#fff}

/* Hidden until it arrives. With scripting off it is simply there. */
.pg-pre [data-p="mascot"],.pg-pre [data-p="bubble"],.pg-pre [data-p="chip"]{opacity:0;visibility:hidden}
@media (scripting:none){.pg-pre [data-p="mascot"],.pg-pre [data-p="bubble"],.pg-pre [data-p="chip"]{opacity:1;visibility:visible}}

.pg-float{position:relative;display:block;animation:pg-float 3.4s ease-in-out infinite}
.pg-body{position:relative;display:block;overflow:visible}
@keyframes pg-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.pg-halo{position:absolute;left:6%;top:28%;width:88%;height:70%;border-radius:50%;background:rgb(28 10 38/.16);filter:blur(11px);transform:translate(-7%,12%)}
.pg-ground{position:absolute;left:50%;bottom:-9px;width:62%;height:9px;border-radius:50%;background:radial-gradient(ellipse at center,rgb(28 10 38/.26),rgb(28 10 38/0) 70%);transform:translateX(-50%);animation:pg-ground 3.4s ease-in-out infinite}
@keyframes pg-ground{0%,100%{transform:translateX(-50%) scaleX(1);opacity:.95}50%{transform:translateX(-50%) scaleX(.8);opacity:.6}}
.pg-antenna{position:absolute;left:0;top:0;display:block;transform-origin:50% 35%;will-change:transform;animation:pg-wiggle 3.2s ease-in-out infinite}
@keyframes pg-wiggle{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(8deg)}}

/* Eyes follow the pointer (--gx/--gy are written by the gaze listener). */
.pg-eyes{transform:translate(calc(var(--gx,.7)*1px),calc(var(--gy,.05)*1px));transition:transform .22s cubic-bezier(.22,1,.36,1)}
.pg-face{transform:translate(calc(var(--gx,.7)*.45px),calc(var(--gy,.05)*.35px));transition:transform .3s cubic-bezier(.22,1,.36,1)}
.pg-eye{transform-box:fill-box;transform-origin:center;animation:pg-blink 5.2s infinite;animation-delay:var(--pg-blink,0s)}
@keyframes pg-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
.pg-smile{transform-box:fill-box;transform-origin:center;transition:transform .25s cubic-bezier(.34,1.56,.64,1)}
.pg-arm{transform-box:fill-box;transform-origin:50% 14%;transition:transform .4s cubic-bezier(.34,1.56,.64,1)}

/* Poked, or hovered: squints happily and lifts its arms. */
.pg-mascot:hover .pg-eye,.pg.is-happy .pg-eye{animation:none;transform:scaleY(.42)}
.pg-mascot:hover .pg-smile,.pg.is-happy .pg-smile{transform:scale(1.3,1.2)}
.pg-mascot:hover .pg-arm-l,.pg.is-happy .pg-arm-l{transform:rotate(34deg)}
.pg-mascot:hover .pg-arm-r,.pg.is-happy .pg-arm-r{transform:rotate(-34deg)}

/* On a dark background: a hairline of light round the panda. */
.pg-dark .pg-body,.pg-dark .pg-antenna svg{filter:drop-shadow(0 0 .8px rgb(255 255 255/.7)) drop-shadow(0 0 2px rgb(255 255 255/.18))}

@media (prefers-reduced-motion:reduce){
  .pg-float,.pg-ground,.pg-antenna,.pg-eye,.pg-dot{animation:none}
  .pg-eyes,.pg-face,.pg-arm{transition:none}
}
`;
