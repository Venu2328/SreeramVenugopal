import { useId } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { type Venture } from '../data/content';

/**
 * A venture as a poster card, after the artwork on the GitHub profile: wave
 * pattern, a coral sun with line art turning over it, and a round seal.
 */
export const VentureCard = ({ v }: { v: Venture }) => (
  <article className={`feature feature-${v.art}`}>
    <Waves />
    <div className="feature-copy">
      <p className="kicker">{v.kicker}</p>
      <h2>{v.name}</h2>
      <p className="tagline">{v.line}</p>
      <p>{v.body}</p>
      <a className="pill" href={v.href} target="_blank" rel="noopener noreferrer">
        {v.link}
        <ArrowUpRight aria-hidden="true" size={18} />
      </a>
    </div>
    <div className="feature-art" aria-hidden="true">
      {v.art === 'atom' ? <Atom /> : <Tangle />}
    </div>
    <Seal text={v.seal} />
  </article>
);

/** Seigaiha: rows of nested arcs, each row covering the one above. */
const Waves = () => {
  const id = useId();
  const centres = [[20, 0], [0, 10], [40, 10], [20, 20], [0, 30], [40, 30]];

  return (
    <svg className="waves" aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="40" height="20" patternUnits="userSpaceOnUse">
          {centres.map(([cx, cy]) =>
            [19.5, 13, 6.5].map((r) => <circle key={`${cx}-${cy}-${r}`} cx={cx} cy={cy} r={r} />),
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};

/** SciPhyLabs: an atom. */
const Atom = () => (
  <svg viewBox="0 0 480 400">
    <circle className="sun" cx="240" cy="200" r="168" />
    <g className="spin">
      {[0, 60, 120].map((deg) => (
        <ellipse key={deg} className="orbit" cx="240" cy="200" rx="224" ry="74" transform={`rotate(${deg} 240 200)`} />
      ))}
      <circle className="dot" cx="464" cy="200" r="9" />
      <circle className="dot" cx="128" cy="134" r="9" />
      <circle className="dot" cx="128" cy="266" r="9" />
    </g>
    <circle className="dot" cx="240" cy="200" r="28" />
    <circle className="core" cx="240" cy="200" r="13" />
  </svg>
);

/** Neukee: a tangle of dependencies, as on neukee.github.io. */
const Tangle = () => (
  <svg viewBox="0 0 480 400">
    <circle className="sun" cx="240" cy="200" r="168" />
    <g className="spin">
      {[168, 58, 132, 92, 150, 40, 116, 74, 160].map((ry, i) => (
        <ellipse
          key={ry}
          className={`orbit thread-${i % 3}`}
          cx="240"
          cy="200"
          rx="186"
          ry={ry}
          transform={`rotate(${i * 20} 240 200)`}
        />
      ))}
    </g>
  </svg>
);

const Seal = ({ text }: { text: string }) => {
  const id = useId();

  return (
    <svg className="seal" viewBox="0 0 120 120" aria-hidden="true">
      <circle className="seal-disc" cx="60" cy="60" r="60" />
      <path id={id} d="M60 16a44 44 0 1 1 -.1 0" fill="none" />
      <text>
        <textPath href={`#${id}`} textLength="272">
          {text}
        </textPath>
      </text>
      <text className="bloom" x="60" y="70" textAnchor="middle">
        ✿
      </text>
    </svg>
  );
};
