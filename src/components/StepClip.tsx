import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink, RotateCcw } from 'lucide-react';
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

interface StepClipProps {
  video: NonNullable<Recipe['video']>;
  clip: NonNullable<RecipeStep['clip']>;
  creditName?: string;
}

/**
 * The part of the recipe video that shows this step: muted and looping.
 * Uses YouTube's own player, with nothing drawn over it.
 */
const StepClip: React.FC<StepClipProps> = ({ video, clip, creditName }) => {
  const holder = useRef<HTMLDivElement>(null);
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
  const { t } = useT();
  const [failed, setFailed] = useState(false);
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

  const { youtubeId, shape } = video;
  const { start, end } = clip;

  useEffect(() => {
    const box = holder.current;
    if (!online || !box) return;
    let player: YTPlayer | null = null;
    let loop: ReturnType<typeof setInterval> | undefined;
    let gone = false;
    // YouTube swaps this element for its iframe, so React mustn't own it.
    const target = document.createElement('div');
    box.appendChild(target);
    const giveUp = setTimeout(() => setFailed(true), 15000);
    const again = () => {
      player?.seekTo?.(start, true);
      player?.playVideo?.();
    };

    loadYouTube()
      .then((YT) => {
        if (gone) return;
        player = new YT.Player(target, {
          videoId: youtubeId,
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: { start, end, autoplay: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1, mute: 1, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              clearTimeout(giveUp);
              setFailed(false); // it may arrive after we gave up
              loop = setInterval(() => {
                if ((player?.getCurrentTime?.() ?? 0) >= end - 0.2) again();
              }, 250);
            },
            onStateChange: (e: { data: number }) => {
              if (e.data === 0) again(); // ended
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
      player?.destroy();
      box.replaceChildren();
    };
  }, [online, attempt, youtubeId, start, end]);

  return (
    <figure className="step-clip">
      {!online ? (
        <p className="step-clip-note">{t('videoOffline')}</p>
      ) : failed ? (
        <p className="step-clip-note">
          {t('videoFailed')}{' '}
          <button type="button" onClick={tryAgain}><RotateCcw aria-hidden="true" /> {t('tryAgain')}</button>
        </p>
      ) : null}
      <div className={`step-clip-box ${shape}`} hidden={!online || failed}>
        <div ref={holder} className="step-clip-player" />
      </div>
      <figcaption>
        {creditName && <span>{t('videoBy', { name: creditName })}</span>}
        <a href={`https://youtu.be/${youtubeId}?t=${start}`} target="_blank" rel="noreferrer">
          {t('watchFull')} <ExternalLink aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
};

export default StepClip;
