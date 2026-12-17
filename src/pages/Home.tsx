import { Clip } from '../components/Clip';
import { Band, Footer, Header, SocialCircles } from '../components/Layout';
import { achievements, books, intro, name, roles, ventures } from '../data/content';
import { github } from '../data/github';
import { videos } from '../data/media';

export const Home = () => {
  const talk = videos[0];

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Band>
          <div className="split">
            <img
              className="art"
              src="/art/computer.jpg"
              alt="Illustration of someone working at a computer in an open field"
              width="900"
              height="1125"
              fetchPriority="high"
            />
            <div>
              <h1>{name}</h1>
              <ul className="roles">
                {roles.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <ul className="intro">
                {intro.map((line) => (
                  <li key={line.mark}>
                    <span aria-hidden="true">{line.mark}</span>
                    {line.text}
                  </li>
                ))}
              </ul>
              <SocialCircles />
            </div>
          </div>
        </Band>

        <Band id="ventures" grey>
          <div className="split">
            <img
              className="art"
              src="/art/grass.jpg"
              alt="Illustration of someone lying on grass, listening to music"
              width="736"
              height="564"
              loading="lazy"
            />
            <div>
              {ventures.map((v) => (
                <article key={v.name} className="venture">
                  <h2>{v.name}</h2>
                  <p className="role">{v.role}</p>
                  <p className="lede">{v.line}</p>
                  <p>{v.body}</p>
                  <a className="button" href={v.href} target="_blank" rel="noopener noreferrer">
                    {v.link}
                  </a>
                </article>
              ))}
            </div>
          </div>
        </Band>

        <Band id="research">
          <div className="prose">
            <h2>Cryptography and LLM watermarking</h2>
            <p>
              I am a researcher with a team at IIT Kanpur, working on cryptography and on
              watermarking for large language models.
            </p>
            <p>
              A watermark hides a statistical signal in what a model writes, so that its origin can
              be checked later. The questions I care about are trust, provenance and security.
            </p>
            <p>
              <a href="https://orcid.org/0009-0009-2916-7633" target="_blank" rel="me noopener noreferrer">
                ORCID 0009-0009-2916-7633
              </a>
            </p>
          </div>
        </Band>

        <Band id="books" grey>
          <h2>CS &amp; Physics author</h2>
          <div className="pair">
            {books.map((b) => (
              <div key={b.subject}>
                <h3>{b.subject}</h3>
                <p>{b.text}</p>
                <p className="muted">Being written.</p>
              </div>
            ))}
          </div>
        </Band>

        <Band id="speaking">
          <div className="split split-video">
            <div>
              <h2>Keynote speaker</h2>
              <p>
                Halls, panels and youth parliaments. {talk.note}
              </p>
              <a className="button" href="/social">
                See talks and posts
              </a>
            </div>
            <Clip v={talk} />
          </div>
        </Band>

        <Band id="achievements" grey>
          <h2>Achievements</h2>
          <ul className="achievements">
            {achievements.map((a) => (
              <li key={a.title}>
                <img src={a.logo} alt="" loading="lazy" />
                <div>
                  <h3>{a.title}</h3>
                  <p>
                    {a.issuer}
                    {a.year ? `, ${a.year}` : ''}
                  </p>
                  {a.detail && <p>{a.detail}</p>}
                  <p className="proof">
                    {a.scan && (
                      <a href={a.scan} target="_blank" rel="noopener noreferrer">
                        View certificate
                      </a>
                    )}
                    {a.verify && (
                      <a href={a.verify} target="_blank" rel="noopener noreferrer">
                        Verify on Coursera
                      </a>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="github">
          <h2>GitHub</h2>
          <p>
            {github.contributions} contributions in the year to {github.asOf}. The snake below eats
            through them, redrawn every day.
          </p>
          <img
            className="snake"
            src={github.snake}
            alt="A snake eating through the GitHub contribution grid"
            width="880"
            height="192"
            loading="lazy"
          />
          <ul className="repos">
            {github.repos.map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.name}
                </a>
                <div>
                  <p>{r.note}</p>
                  {r.aside && <p className="muted">{r.aside}</p>}
                </div>
                <span className="muted">{r.language}</span>
              </li>
            ))}
          </ul>
          <a className="button" href={github.url} target="_blank" rel="me noopener noreferrer">
            Open my GitHub
          </a>
        </Band>
      </main>
      <Footer />
    </>
  );
};
