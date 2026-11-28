import React, { createContext, useCallback, useContext, useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';
import { getWeatherAndElevation} from '../Services/weather';
import type {Weather} from '../Services/weather';

export type Pos = { lat: number; lng: number };
type Ctx = {
  pos: Pos | null;
  weather: Weather | null;
  loading: boolean;
  error: string | null;
  locate: () => Promise<void>;
};
const LocCtx = createContext<Ctx>(null as any);
export const useLocationCtx = () => useContext(LocCtx);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [pos, setPos] = useState<Pos | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback(async () => {
    setLoading(true);
    setError(null);
    setWeather(null);
    let p: Pos;
    try {
      const r = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      p = { lat: r.coords.latitude, lng: r.coords.longitude };
      setPos(p);
    } catch {
      setError('No pudimos obtener tu ubicación. Revisa que el permiso de ubicación esté activado.');
      setLoading(false);
      return;
    }
    try {
      setWeather(await getWeatherAndElevation(p.lat, p.lng));
    } catch {
      setError('No pudimos consultar el clima de este punto.');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <LocCtx.Provider value={{ pos, weather, loading, error, locate }}>
      {children}
    </LocCtx.Provider>
  );
}