import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bySoonest, legacyTimers, secondsLeft, timerName, useTimerStore } from '../store/timerStore';
import { translator } from '../i18n';
import { finishedAgo as ago } from '../timerWords';
import { formatClock } from '../utils/time';

const spec = { recipeId: 'curry', stepId: 3, dish: 'Curry', label: 'Simmer', duration: 600 };
const id = 'curry:3';
const store = () => useTimerStore.getState();
const timer = () => store().timers[0];
const left = () => secondsLeft(timer(), Date.now());
const wait = (seconds: number) => vi.advanceTimersByTime(seconds * 1000);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));
  store().clear();
});
afterEach(() => vi.useRealTimers());

describe('timers', () => {
  it('counts down from the end time', () => {
    store().start(spec);
    wait(90);
    expect(left()).toBe(510);
  });

  it('says how long ago it finished, even after being closed', () => {
    store().start(spec);
    wait(600);
    store().tick();
    expect(ago(timer(), Date.now(), translator('en'))).toBe('Finished just now');
    wait(25 * 60);
    store().tick();
    expect(ago(timer(), Date.now(), translator('en'))).toBe('Finished 25 min ago');
    store().addTime(id, 120);
    expect(ago(timer(), Date.now(), translator('en'))).toBeNull();
    expect(left()).toBe(120);
  });

  it('stands still while paused', () => {
    store().start(spec);
    wait(100);
    store().pause(id);
    wait(1000);
    expect(left()).toBe(500);
    store().resume(id);
    wait(10);
    expect(left()).toBe(490);
  });

  it('restarts from the full time', () => {
    store().start(spec);
    wait(200);
    store().restart(id);
    expect(left()).toBe(600);
  });

  it('adds two minutes, running or paused', () => {
    store().start(spec);
    store().addTime(id, 120);
    expect(left()).toBe(720);
    store().pause(id);
    store().addTime(id, 120);
    expect(timer().status).toBe('paused');
    expect(left()).toBe(840);
  });

  it('rings when the time is up, and +2 min sets it going again', () => {
    store().start(spec);
    wait(600);
    store().tick();
    expect(timer().status).toBe('ringing');
    store().addTime(id, 120);
    expect(timer().status).toBe('running');
    expect(left()).toBe(120);
  });

  it('saves nothing while it is only counting', () => {
    store().start(spec);
    const write = vi.spyOn(localStorage, 'setItem');
    wait(5);
    store().tick();
    expect(write).not.toHaveBeenCalled();
    write.mockRestore();
  });

  it('keeps counting while the app is closed', async () => {
    store().start(spec);
    const saved = localStorage.getItem('timers')!;
    store().clear();
    localStorage.setItem('timers', saved);
    wait(400);
    await useTimerStore.persist.rehydrate();
    expect(left()).toBe(200);
  });

  it('rings if it ended while the app was closed', async () => {
    store().start(spec);
    wait(900);
    await useTimerStore.persist.rehydrate();
    store().tick();
    expect(timer().status).toBe('ringing');
  });
});

describe('several timers', () => {
  const rice = { recipeId: 'quick', stepId: 1, dish: 'Rice', label: '5 min', duration: 300 };

  it('runs them together, soonest first, ringing ones on top', () => {
    store().start(spec);
    store().start(rice);
    store().start({ ...spec, recipeId: 'korma', duration: 900 });
    const names = () => bySoonest(store().timers, Date.now()).map(timerName);
    expect(names()).toEqual(['Rice', 'Curry · Step 3', 'Curry · Step 3']);
    wait(600);
    store().tick();
    expect(store().timers.filter((t) => t.status === 'ringing')).toHaveLength(2);
    store().remove('quick:1');
    expect(store().timers.map((t) => t.status)).toEqual(['ringing', 'running']);
  });

  it('keeps them all through a reload', async () => {
    store().start(spec);
    store().start(rice);
    await useTimerStore.persist.rehydrate();
    expect(store().timers).toHaveLength(2);
  });
});

describe('timers saved by the old app', () => {
  const library = JSON.stringify({ state: { activeRecipeId: 'curry', recipes: [{ id: 'curry', name: 'Curry' }] } });
  const old = (t: object) =>
    JSON.stringify({
      state: { steps: [{ id: 3, description: 'Simmer' }], timer: { stepId: 3, duration: 600, ...t } },
    });

  it('keeps a running timer running', () => {
    const [t] = legacyTimers(old({ remainingTime: 250, isRunning: true, isAlarming: false }), library);
    expect(t).toMatchObject({ id, dish: 'Curry', label: 'Simmer', status: 'running' });
    expect(secondsLeft(t, Date.now())).toBe(250);
  });

  it('keeps a paused timer paused and a ringing one ringing', () => {
    expect(legacyTimers(old({ remainingTime: 250, isRunning: false }), library)[0].status).toBe('paused');
    expect(legacyTimers(old({ remainingTime: 0, isAlarming: true }), library)[0].status).toBe('ringing');
  });

  it('ignores no timer and broken data', () => {
    expect(legacyTimers(null, null)).toEqual([]);
    expect(legacyTimers('not json', library)).toEqual([]);
    expect(legacyTimers(JSON.stringify({ state: { timer: { stepId: null } } }), library)).toEqual([]);
  });
});

it('shows hours from an hour up', () => {
  expect(formatClock(299.2)).toBe('05:00');
  expect(formatClock(14400)).toBe('4:00:00');
});

describe('sound settings', () => {
  it('start from the old single switch', async () => {
    localStorage.clear();
    localStorage.setItem('sound-enabled', 'false');
    vi.resetModules();
    const { useSettingsStore } = await import('../store/settingsStore');
    expect(useSettingsStore.getState()).toMatchObject({ alarmSound: false, tapSound: false });
    localStorage.removeItem('sound-enabled');
  });
});
