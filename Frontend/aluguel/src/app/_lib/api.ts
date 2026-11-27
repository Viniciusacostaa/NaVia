// Endereço do backend. Na Vercel, defina NEXT_PUBLIC_API_URL (ex.: https://xxxx.ngrok-free.app)
// e faça um novo deploy. Sem a variável, usa o backend local.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5277").replace(/\/+$/, "")

/**
 * fetch para a API da NaVia. Recebe só o caminho (ex.: "/api/Carros") e
 * adiciona o header que evita a página de aviso do ngrok gratuito.
 */
export function apiFetch(caminho: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set("ngrok-skip-browser-warning", "true")
  return fetch(`${API_URL}${caminho}`, { ...init, headers })
}
