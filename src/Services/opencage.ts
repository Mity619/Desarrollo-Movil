const API_KEY = import.meta.env.VITE_OPENCAGE_API_KEY; 

export const getAddress = async (lat: number, lng: number) => {
  try {
    const response = await fetch(
      `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${API_KEY}&language=es`
    );
    const data = await response.json();
    return data.results[0]?.formatted || "Dirección no encontrada";
  } catch (error) {
    console.error("Error obteniendo dirección:", error);
    return "Error de red";
  }
};