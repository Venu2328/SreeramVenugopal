import { type ReactNode } from 'react';
import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import { email, name } from '../data/content';
import { profiles } from '../data/profiles';

/** The Google Site's frame: a red bar, alternating bands, and the footer art. */

const nav = [
  { label: 'Ventures', href: '/#ventures' },
  { label: 'Research', href: '/#research' },
  { label: 'Books', href: '/#books' },
  { label: 'GitHub', href: '/#github' },
  { label: 'Social', href: '/social' },
  { label: 'Contact', href: '#contact' },
];

export const Header = ({ current }: { current?: string }) => (
  <header className="bar">
    <div className="wrap bar-row">
      <a href="/" className="brand">
        <img src="/art/avatar.jpg" alt="" width="40" height="40" />
        {name}
      </a>
      <nav aria-label="Primary">
        <ul>
          {nav.map((n) => (
            <li key={n.label}>
              <a href={n.href} aria-current={n.href === current ? 'page' : undefined}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </header>
);

export const Band = ({
  id,
  grey = false,
  children,
}: {
  id?: string;
  grey?: boolean;
  children: ReactNode;
}) => (
  <section id={id} className={grey ? 'band band-grey' : 'band'}>
    <div className="wrap">{children}</div>
  </section>
);

const circles = [
  { label: 'X', href: 'https://x.com/sreeram23_', Icon: Twitter },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sreeramvenugopal/', Icon: Linkedin },
  { label: 'Instagram', href: 'https://www.instagram.com/venuuu7_', Icon: Instagram },
  { label: 'GitHub', href: 'https://github.com/Venu2328', Icon: Github },
];

export const SocialCircles = () => (
  <ul className="circles">
    {circles.map(({ label, href, Icon }) => (
      <li key={label}>
        <a href={href} target="_blank" rel="me noopener noreferrer" aria-label={label}>
          <Icon aria-hidden="true" size={18} />
        </a>
      </li>
    ))}
  </ul>
);

/**
 * Contact and profile links, then the artwork from the GitHub profile. The
 * artwork's last line is drawn here rather than inside the SVG so that the year
 * stays current.
 */
export const Footer = () => (
  <footer id="contact" className="foot">
    <div className="wrap foot-links">
      <p>
        <a className="button" href={`mailto:${email}`}>
          Email me
        </a>
        <span>{email}</span>
      </p>
      <ul>
        {profiles.map((p) => (
          <li key={p.name}>
            <a href={p.href} target="_blank" rel="me noopener noreferrer">
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </div>

    <div className="foot-art">
      <img
        src="/footer.svg"
        alt="Good Books and Good mentors are the same, they teach you that's beyond you. Sreeram."
        width="1200"
        height="470"
        loading="lazy"
      />
      <p suppressHydrationWarning>VENU2328 · PUDUCHERRY, INDIA · © {new Date().getFullYear()}</p>
    </div>
  </footer>
);
