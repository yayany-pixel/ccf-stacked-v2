import { refreshGateway, type AiProvider } from "./config";

export class ModelError extends Error {
  constructor(public readonly status: number) { super(`model_http_${status}`); }
}

// Retry the rejected HTTP call only, never the whole tool loop, usage
// reservation, review write or private-party workflow. Both attempts share
// the original time limit. Do not retry a direct provider's invalid key.
export async function modelRequest<T>(provider: AiProvider, payload: unknown, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const body = JSON.stringify(payload);
  const request = (p: AiProvider) => fetch(p.endpoint, {
    method: "POST", cache: "no-store", redirect: "error",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.apiKey}` },
    signal: controller.signal, body,
  });
  try {
    let response = await request(provider);
    if (response.status === 401 && provider.viaGateway) {
      await response.body?.cancel();
      const refreshed = refreshGateway(provider);
      if (refreshed && !controller.signal.aborted) {
        response = await request(refreshed);
        console.info("[AskCCF] gateway auth retry", response.status);
        if (response.ok) Object.assign(provider, refreshed);
      }
    }
    if (!response.ok) throw new ModelError(response.status);
    return await response.json() as T;
  } finally {
    clearTimeout(timer);
  }
}
