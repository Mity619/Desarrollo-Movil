const API_KEY = import.meta.env.VITE_GIPHY_API_KEY;
const BASE_URL = "https://api.giphy.com/v1/gifs/search";

export const searchGifs = async (query: string, limit: number = 25, offset: number = 0) => {
  try {
    const params = new URLSearchParams({
      api_key: API_KEY,
      q: query,
      limit: limit.toString(),
      offset: offset.toString(),
      rating: "g",
      lang: "es", // Puedes cambiarlo a "en" si prefieres
    });

    const resp = await fetch(`${BASE_URL}?${params}`);
    
    if (!resp.ok) {
      throw new Error(`HTTP Error ${resp.status}`);
    }

    const data = await resp.json();
    return data.data; // Giphy devuelve los resultados dentro de la propiedad "data"
  } catch (error: any) {
    console.error("Error buscando GIFs:", error.message);
    throw error;
  }
};