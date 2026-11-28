export type Weather = { temperatura: number; humedad: number; elevacion: number };

export const getWeatherAndElevation = async (lat: number, lng: number): Promise<Weather> => {
  const [w, e] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m`),
    fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`),
  ]);
  if (!w.ok || !e.ok) throw new Error('Open-Meteo no respondió');
  const wd = await w.json();
  const ed = await e.json();
  return {
    temperatura: wd.current.temperature_2m,
    humedad: wd.current.relative_humidity_2m,
    elevacion: ed.elevation[0],
  };
};