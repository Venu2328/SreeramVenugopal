import { useEffect, useRef, useState } from 'react';
import { type Video } from '../data/media';

/**
 * A talk, cued to the passage that matters. It starts by itself when it scrolls
 * into view, muted because browsers block autoplay with sound. Visitors who ask
 * for reduced motion get our own still and a Play button instead.
 */
export const Clip = ({ v }: { v: Video }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState<'muted' | 'sound' | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying((p) => p ?? 'muted');
        io.disconnect();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const src = `https://www.youtube-nocookie.com/embed/${v.youtubeId}?start=${v.start}&end=${v.end}&rel=0&autoplay=1&playsinline=1${playing === 'muted' ? '&mute=1' : ''}`;

  return (
    <div ref={ref}>
      {playing ? (
        <iframe
          className="video"
          src={src}
          title={`${v.title}, ${v.outlet}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        />
      ) : (
        <button type="button" className="video poster" onClick={() => setPlaying('sound')} aria-label={`Play: ${v.title}`}>
          <img src={v.poster} alt="" />
          <span aria-hidden="true">Play</span>
        </button>
      )}
    </div>
  );
};
