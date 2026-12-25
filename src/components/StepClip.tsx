import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CookingPot, ExternalLink, Pause, Play, RotateCcw } from 'lucide-react';
import type { Recipe, RecipeStep } from '../data/recipes';
import { useT } from '../i18n';
import { loadYouTube, type YTPlayer } from '../utils/youtube';

const subscribeOnline = (changed: () => void) => {
  window.addEventListener('online', changed);
  window.addEventListener('offline', changed);
  return () => {
    window.removeEventListener('online', changed);
    window.removeEventListener('offline', changed);
  };
};

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

interface StepClipProps {
  video: NonNullable<Recipe['video']>;
  clip: NonNullable<RecipeStep['clip']>;
  creditName?: string;
}

/**
 * The part of the recipe video that shows this step: muted, over and over.
 * It is YouTube's own player with nothing drawn over it. Its bar for the whole video is off;
 * ours, below it, is only for this part. One player serves every step, so the next part
 * starts at once instead of loading again.
 */
const StepClip: React.FC<StepClipProps> = ({ video, clip, creditName }) => {
  const holder = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const part = useRef(clip);
  const jumpedAt = useRef(0);
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
  const { t } = useT();
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  // YouTube's box is plain black until something plays.
  const [seen, setSeen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const tryAgain = () => {
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  // Back online is worth another try.
  useEffect(() => {
    window.addEventListener('online', tryAgain);
    return () => window.removeEventListener('online', tryAgain);
  }, []);

  const fromStart = useCallback((play = true) => {
    jumpedAt.current = Date.now();
    if (bar.current) bar.current.style.transform = 'scaleX(0)';
    player.current?.seekTo?.(part.current.start, true);
    if (play) player.current?.playVideo?.();
    else player.current?.pauseVideo?.();
  }, []);

  const { youtubeId, shape } = video;
  const { start, end } = clip;

  // Another step: the same player jumps to its part.
  useEffect(() => {
    if (part.current.start === start && part.current.end === end) return;
    part.current = { start, end };
    fromStart(!still());
  }, [start, end, fromStart]);

  useEffect(() => {
    const box = holder.current;
    if (!online || !box) return;
    let loop: ReturnType<typeof setInterval> | undefined;
    let gone = false;
    let reveal: ReturnType<typeof setTimeout> | undefined;
    // YouTube swaps this element for its iframe, so React mustn't own it.
    const target = document.createElement('div');
    box.appendChild(target);
    const giveUp = setTimeout(() => setFailed(true), 15000);
    const loadedFor = part.current.start;

    const watch = () => {
      // Right after a jump the player still tells the old time.
      if (Date.now() - jumpedAt.current < 700) return;
      const { start, end } = part.current;
      const now = player.current?.getCurrentTime?.() ?? start;
      if (now >= end - 0.2 || now < start - 2) return fromStart();
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, (now - start) / (end - start))})`;
    };

    loadYouTube()
      .then((YT) => {
        if (gone) return;
        player.current = new YT.Player(target, {
          videoId: youtubeId,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: { start: loadedFor, autoplay: still() ? 0 : 1, mute: 1, playsinline: 1, rel: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3 },
          events: {
            onReady: () => {
              clearTimeout(giveUp);
              setFailed(false); // it may arrive after we gave up
              if (part.current.start !== loadedFor) fromStart(!still()); // moved on while it loaded
              loop = setInterval(watch, 200);
              // A phone may refuse to start it by itself: then YouTube's own play button must be there.
              reveal = setTimeout(() => setSeen(true), 6000);
            },
            onStateChange: (e: { data: number }) => {
              if (e.data === 0) fromStart(); // the whole video ended
              else if (e.data !== 3) setPlaying(e.data === 1); // 3: loading, between the two
              if (e.data === 1) setSeen(true);
            },
            onError: () => setFailed(true),
          },
        });
      })
      .catch(() => setFailed(true));

    return () => {
      gone = true;
      clearTimeout(giveUp);
      clearInterval(loop);
      clearTimeout(reveal);
      player.current?.destroy();
      player.current = null;
      setPlaying(false);
      setSeen(false);
      box.replaceChildren();
    };
  }, [online, attempt, youtubeId, fromStart]);

  const showing = online && !failed;
  return (
    <figure className={showing ? `step-clip ${shape}` : 'step-clip off'}>
      {!online ? (
        <p className="step-clip-note">{t('videoOffline')}</p>
      ) : failed ? (
        <p className="step-clip-note">
          {t('videoFailed')}{' '}
          <button type="button" onClick={tryAgain}><RotateCcw aria-hidden="true" /> {t('tryAgain')}</button>
        </p>
      ) : null}
      <div className="step-clip-box" hidden={!showing}>
        {!seen && <p className="step-clip-wait"><CookingPot aria-hidden="true" /> <span className="sr-only">{t('videoLoading')}</span></p>}
        <div ref={holder} className={seen ? 'step-clip-player' : 'step-clip-player waiting'} />
      </div>
      <figcaption hidden={!showing}>
        <button
          type="button"
          className="icon-btn"
          aria-label={t(playing ? 'pauseVideo' : 'playVideo')}
          onClick={() => (playing ? player.current?.pauseVideo?.() : player.current?.playVideo?.())}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <span className="step-clip-bar" aria-hidden="true"><b ref={bar} /></span>
        <button type="button" className="icon-btn" aria-label={t('replayVideo')} onClick={() => fromStart()}>
          <RotateCcw />
        </button>
        <a href={`https://youtu.be/${youtubeId}?t=${start}`} target="_blank" rel="noreferrer" aria-label={`${creditName ? `${t('videoBy', { name: creditName })}. ` : ''}${t('watchFull')}`}>
          {creditName ?? t('watchFull')} <ExternalLink aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
};

export default StepClip;
