/**
 * Speaking footage and broadcast appearances.
 *
 * Each entry embeds YouTube with `start` and `end` (both in seconds), so a
 * short passage inside a long recording plays on its own rather than making a
 * viewer hunt for it.
 */
export type Video = {
  title: string;
  /** The stage, the broadcast, or the event it was recorded at. */
  outlet: string;
  /** The id from the URL: youtu.be/<id> or youtube.com/watch?v=<id> */
  youtubeId: string;
  /** Seconds into the video where the relevant passage begins. */
  start?: number;
  /** Seconds where it ends. Playback stops here. */
  end?: number;
  /**
   * A still to show before playback. Set one: YouTube's own thumbnail for a
   * whole event is usually a frame of somebody else.
   */
  poster?: string;
  /** One line on what is being said or shown. */
  note: string;
};

export const videos: Video[] = [
  {
    title: 'Taking the floor',
    outlet: 'Youth Parliament · Opposition bench',
    youtubeId: 'mUIMg18RI4U',
    start: 285, // 4:45
    end: 325, //   5:25: exactly 40 seconds. Past this it runs into other speakers.
    poster: '/thumbnail-yt1.png',
    note: 'A case argued in front of a hall, unscripted and on the record.',
  },
];

/** Product Shorts from the SciPhyLabs channel. `id` is the part after /shorts/. */
export const reels = [
  { id: '-faxcHitg-4', title: 'SciPhyLabs for students' },
  { id: 'oSQPEV-XNmM', title: 'Is physics back to life again?' },
];
