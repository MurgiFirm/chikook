import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink } from 'lucide-react';
import type { Recipe, RecipeStep } from '../data/recipes';
import { reducedMotion } from '../utils/motion';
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
  const [failed, setFailed] = useState(false);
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
          playerVars: { start, end, autoplay: reducedMotion() ? 0 : 1, mute: 1, playsinline: 1, rel: 0 },
          events: {
            onReady: () => {
              clearTimeout(giveUp);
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
  }, [online, youtubeId, start, end]);

  return (
    <figure className="step-clip">
      {!online ? (
        <p className="step-clip-note">The video needs internet. The step is all here without it.</p>
      ) : failed ? (
        <p className="step-clip-note">The video couldn't load here. Try the full video below.</p>
      ) : null}
      <div className="step-clip-box" hidden={!online || failed}>
        <div ref={holder} className={`step-clip-player ${shape}`} />
      </div>
      <figcaption>
        {creditName && <span>Video: {creditName}</span>}
        <a href={`https://youtu.be/${youtubeId}?t=${start}`} target="_blank" rel="noreferrer">
          Watch full video <ExternalLink aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
};

export default StepClip;
