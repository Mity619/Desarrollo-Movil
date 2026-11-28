const BASE_URL = "https://jsonplaceholder.typicode.com";

// Clase de Error personalizada (Slide 18)
export class HttpError extends Error {
  status: number;
  data: any;
  constructor(status: number, data: any) {
    super(data?.message ?? `HTTP ${status}`);
    this.status = status;
    this.data = data;
  }
}

// Función principal reutilizable
export async function http(path: string, { method = "GET", body, headers, ...rest }: any = {}) {
  const res = await fetch(BASE_URL + path, {
    method,
    headers: {
      Accept: "application/json",
      ...(body && !(body instanceof FormData) && { "Content-Type": "application/json" }),
      ...headers,
    },
    body: body instanceof FormData ? body : body && JSON.stringify(body),
    ...rest,
  });

  if (!res.ok) {
    // Intentar leer el error del servidor, si falla retorna null (Slide 14)
    const detail = await res.json().catch(() => null); 
    throw new HttpError(res.status, detail);
  }

  // 204 significa "No Content" (típico en DELETE)
  return res.status === 204 ? null : res.json(); 
}