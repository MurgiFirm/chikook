import { create } from 'zustand';
import type { Key } from './i18n/strings';
import { useCookingStore } from './store/cookingStore';
import { useTimerStore, type Timer } from './store/timerStore';

interface Offer {
  words: Key;
  undo: () => void;
}

/** The last thing that can still be taken back. */
export const useUndo = create<{ offer: Offer | null }>(() => ({ offer: null }));
const drop = () => useUndo.setState({ offer: null });

// Once cooking moves on, going back would lose the newer step.
useCookingStore.subscribe(drop);

/** Does something that loses a timer, and offers it back for a few seconds. It keeps counting meanwhile. */
export function undoable(words: Key, action: () => void, timer: Timer) {
  const { id, recipeId } = timer;
  const mine = (t: Timer) => t.id === id || (recipeId !== 'quick' && t.recipeId === recipeId);
  const timers = useTimerStore.getState().timers.filter(mine);
  const { progress, got } = useCookingStore.getState();
  action();

  const offer = {
    words,
    undo: () => {
      useTimerStore.setState((s) => ({ timers: [...s.timers.filter((t) => !mine(t)), ...timers] }));
      if (recipeId !== 'quick') {
        useCookingStore.setState((s) => ({
          progress: { ...s.progress, [recipeId]: progress[recipeId] ?? [] },
          got: { ...s.got, [recipeId]: got[recipeId] ?? [] },
        }));
      }
      drop();
    },
  };
  useUndo.setState({ offer });
  setTimeout(() => useUndo.getState().offer === offer && drop(), 7000);
}
