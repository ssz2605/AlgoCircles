import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DEMO_LENGTH, scenes } from '../data/demo';
import { useStore } from './StoreContext';

const DemoContext = createContext(null);
const sceneIndexAt = (t) => Math.max(0, scenes.findIndex((s) => t >= s.start && t < s.end));

export function DemoProvider({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const store = useStore();
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [clean, setClean] = useState(false);
  const [t, setT] = useState(0);
  const [cursor, setCursor] = useState({ x: 300, y: 640, click: 0, visible: false });

  const lastT = useRef(0);
  const sceneRef = useRef(-1);
  const playingRef = useRef(true);
  const timers = useRef([]);
  const activeRef = useRef(false);
  playingRef.current = playing;
  activeRef.current = active;

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const goTo = useCallback(
    (time) => {
      clearTimers();
      const idx = sceneIndexAt(time);
      setT(time);
      lastT.current = time;
      if (sceneRef.current !== idx) {
        if (idx === 0 && time < 0.5) store.reset();
        sceneRef.current = idx;
        navigate(scenes[idx].path);
      }
    },
    [navigate, store],
  );

  const start = useCallback(() => {
    store.reset();
    setActive(true);
    setPlaying(true);
    setClean(false);
    sceneRef.current = -1;
    setCursor({ x: 300, y: 640, click: 0, visible: true });
    goTo(0);
  }, [goTo, store]);

  const stop = useCallback(() => {
    clearTimers();
    setActive(false);
    setCursor((c) => ({ ...c, visible: false }));
    sceneRef.current = -1;
  }, []);

  const restart = useCallback(() => {
    store.reset();
    sceneRef.current = -1;
    setPlaying(true);
    setCursor({ x: 300, y: 640, click: 0, visible: true });
    goTo(0);
  }, [goTo, store]);

  // Clock
  useEffect(() => {
    if (!active || !playing) return undefined;
    const id = setInterval(() => {
      setT((prev) => {
        const next = prev + 0.1;
        if (next >= DEMO_LENGTH) {
          // loop back to the hero
          setTimeout(restart, 0);
          return DEMO_LENGTH;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [active, playing, restart]);

  // Scene routing + cursor steps
  useEffect(() => {
    if (!active) return;
    const idx = sceneIndexAt(t);
    if (sceneRef.current !== idx) {
      sceneRef.current = idx;
      navigate(scenes[idx].path);
    }
    scenes[idx].steps.forEach((step) => {
      if (lastT.current < step.at && step.at <= t) {
        const el = document.querySelector(`[data-demo="${step.sel}"]`);
        if (!el) return;
        const r = el.getBoundingClientRect();
        setCursor((c) => ({ ...c, visible: true, x: r.left + r.width / 2, y: r.top + r.height / 2 }));
        if (step.click) {
          timers.current.push(
            setTimeout(() => {
              if (!playingRef.current || !activeRef.current) return;
              setCursor((c) => ({ ...c, click: c.click + 1 }));
              el.click();
            }, 900),
          );
        }
      }
    });
    lastT.current = t;
  }, [t, active, navigate]);

  // Pausing cancels pending clicks
  useEffect(() => {
    if (!playing) clearTimers();
  }, [playing]);

  // Leaving the demo when the user navigates by themselves is allowed; scene routing
  // only ever pushes the current scene's path, so nothing else to do here.
  const value = {
    active, playing, clean, t, cursor, pathname,
    start, stop, restart, seek: goTo,
    toggle: () => setPlaying((p) => !p),
    toggleClean: () => setClean((c) => !c),
    caption: active ? scenes[sceneIndexAt(t)].caption : null,
  };
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export const useDemo = () => useContext(DemoContext);
