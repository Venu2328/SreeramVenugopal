import { Clip } from '../components/Clip';
import { Band, Footer, Header, SocialCircles } from '../components/Layout';
import { reels, videos } from '../data/media';
import { instagram, posts } from '../data/posts';
import { articles, writingHome } from '../data/writing';

const youtube = 'https://www.youtube-nocookie.com/embed';

/** Everything posted in public, on one screen or two. */
export const Social = () => (
  <>
    <Header current="/social" />
    <main id="main-content" tabIndex={-1}>
      <Band>
        <div className="social-head">
          <h1>Talks and posts</h1>
          <SocialCircles />
        </div>

        <div className="clips">
          {videos.map((v) => (
            <figure key={v.youtubeId} className="clip-wide">
              <Clip v={v} />
              <figcaption>
                {v.title}
                <span className="muted">{v.outlet}</span>
              </figcaption>
            </figure>
          ))}
          {reels.map((r) => (
            <figure key={r.id}>
              <iframe
                className="reel"
                src={`${youtube}/${r.id}?rel=0`}
                title={r.title}
                loading="lazy"
                allow="encrypted-media; picture-in-picture; fullscreen"
              />
              <figcaption>{r.title}</figcaption>
            </figure>
          ))}
        </div>
      </Band>

      <Band grey>
        <div className="feed">
          {posts.map((p) => (
            <figure key={p.id}>
              {p.unavailable ? (
                <blockquote className="quote">
                  <p>{p.head}</p>
                  <p>{p.note}</p>
                </blockquote>
              ) : (
                <iframe
                  className="insta"
                  src={`https://www.instagram.com/p/${p.id}/embed`}
                  title={p.head}
                  loading="lazy"
                />
              )}
              <figcaption>
                {!p.unavailable && p.head}
                <span className="muted">{p.byline}</span>
              </figcaption>
            </figure>
          ))}

          <div>
            <h2>Essays</h2>
            <ul className="essays">
              {articles.map((a) => (
                <li key={a.href}>
                  {a.cover && <img src={a.cover} alt="" loading="lazy" />}
                  <a href={a.href} target="_blank" rel="noopener noreferrer">
                    {a.title}
                  </a>
                  <span className="muted">
                    {a.display}, {a.readTime}
                  </span>
                </li>
              ))}
            </ul>
            <p>
              <a href={writingHome} target="_blank" rel="me noopener noreferrer">
                More on Medium
              </a>
              <br />
              <a href={instagram} target="_blank" rel="me noopener noreferrer">
                More on Instagram
              </a>
            </p>
          </div>
        </div>
      </Band>
    </main>
    <Footer />
  </>
);
