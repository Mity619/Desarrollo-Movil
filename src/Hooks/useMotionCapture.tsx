import { useState, useRef, useCallback, useEffect } from 'react';
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';

export type Accel = { x: number; y: number; z: number };

export const useMotionCapture = (duration = 3000) => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [current, setCurrent] = useState<Accel>({ x: 0, y: 0, z: 0 });
  const [lastValid, setLastValid] = useState<Accel | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handle = useRef<PluginListenerHandle | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const last = useRef<Accel | null>(null);

  const stop = useCallback(async () => {
    clearTimeout(timer.current);
    await handle.current?.remove();
    handle.current = null;
    setLastValid(last.current);
    if (!last.current) setError('No se recibieron lecturas del acelerómetro. Intenta de nuevo en un teléfono real.');
    setIsCapturing(false);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    last.current = null;
    setLastValid(null);
    setIsCapturing(true);
    try {
      handle.current = await Motion.addListener('accel', (e) => {
        const a = e.accelerationIncludingGravity;
        if (a?.x == null || a?.y == null || a?.z == null) return;
        const sample = { x: a.x, y: a.y, z: a.z };
        last.current = sample;
        setCurrent(sample);
      });
      timer.current = setTimeout(stop, duration); // el timer arranca cuando ya hay listener
    } catch {
      setError('No se pudo acceder al acelerómetro.');
      setIsCapturing(false);
    }
  }, [duration, stop]);

  useEffect(() => () => {
    clearTimeout(timer.current);
    handle.current?.remove();
  }, []);

  return { isCapturing, current, lastValid, error, start };
};