export class ApiError extends Error {
  constructor(message, { kind, status = null, code = null, details = null, url = null, cause } = {}) { super(message, cause === undefined ? undefined : { cause }); this.name = "ApiError"; this.kind = kind; this.status = status; this.code = code; this.details = details; this.url = url; }
}
export function buildUrl(baseUrl, path, query = {}) {
  const base = `${String(baseUrl).replace(/\/+$/, "")}/`;
  const url = new URL(String(path).replace(/^\/+/, ""), base);
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  return url.toString();
}
export function createApiClient({ baseUrl, fetchFn = globalThis.fetch, timeoutMs = 2000 } = {}) {
  if (typeof baseUrl !== "string" || !/^https?:\/\//i.test(baseUrl)) throw new TypeError("baseUrl должен быть HTTP(S) URL");
  const parsedBase = new URL(baseUrl); if (parsedBase.search || parsedBase.hash) throw new TypeError("baseUrl не должен содержать query или hash");
  if (typeof fetchFn !== "function") throw new TypeError("fetchFn должен быть функцией");
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) throw new TypeError("timeoutMs должен быть положительным целым числом");
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  async function requestJson(path, { query = {}, signal, timeoutMs: requestTimeout = timeoutMs } = {}) {
    const url = buildUrl(normalizedBase, path, query); const controller = new AbortController();
    const onAbort = () => controller.abort(signal.reason); signal?.addEventListener("abort", onAbort, { once: true });
    let timedOut = false; const timer = setTimeout(() => { timedOut = true; controller.abort(); }, requestTimeout);
    try {
      const response = await fetchFn(url, { method: "GET", headers: { Accept: "application/json" }, signal: controller.signal });
      if (!response || typeof response.ok !== "boolean" || !response.headers || typeof response.json !== "function") throw new ApiError("Некорректный объект ответа", { kind: "invalid-response", url });
      if (response.status === 204) return null;
      const contentType = response.headers?.get?.("content-type") ?? "";
      let body = null; try { body = await response.json(); } catch (error) { if (response.ok) throw new ApiError("Ответ сервера не является корректным JSON", { kind: "invalid-response", url, cause: error }); }
      if (!response.ok) throw new ApiError(body?.error?.message ?? `HTTP ${response.status}`, { kind: "http", status: response.status, code: body?.error?.code ?? null, details: body?.error?.details ?? null, url });
      if (!contentType.toLowerCase().includes("application/json")) throw new ApiError("Сервер вернул ответ не в формате JSON", { kind: "invalid-response", url });
      return body;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (timedOut) throw new ApiError("Время ожидания ответа истекло", { kind: "timeout", url, cause: error });
      if (signal?.aborted) throw new ApiError("Запрос отменён", { kind: "aborted", url, cause: error });
      throw new ApiError("Не удалось связаться с сервером", { kind: "network", url, cause: error });
    } finally { clearTimeout(timer); signal?.removeEventListener("abort", onAbort); }
  }
  return { requestJson };
}
