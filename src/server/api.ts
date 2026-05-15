export function createJsonResponse<TData>(data: TData, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("content-type", "application/json; charset=utf-8");

  return new Response(JSON.stringify(data), {
    ...init,
    headers
  });
}

export function createApiError(status: number, code: string, message: string): Response {
  return createJsonResponse(
    {
      ok: false,
      error: {
        code,
        message
      }
    },
    { status }
  );
}
