/** The parts of YouTube's IFrame player API that we use. */
export interface YTPlayer {
  getCurrentTime?: () => number;
  seekTo?: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo?: () => void;
  pauseVideo?: () => void;
  destroy: () => void;
}

interface YTApi {
  Player: new (element: HTMLElement, options: object) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let loading: Promise<YTApi> | null = null;

/** Adds YouTube's player script the first time a clip is shown. */
export function loadYouTube(): Promise<YTApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  loading ??= new Promise<YTApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      loading = null; // try again next time
      reject(new Error('YouTube did not load'));
    };
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    document.head.appendChild(script);
  });
  return loading;
}
