export interface RecordedCall {
  url: string;
  method: string;
  cache: RequestCache | undefined;
  body?: string;
}

export type ScriptedReply = { status: number; body?: unknown } | Error;

export interface ScriptedFetch {
  fetch: typeof fetch;
  calls: RecordedCall[];
}

export function scriptedFetch(
  replies: readonly ScriptedReply[],
): ScriptedFetch {
  const calls: RecordedCall[] = [];
  const pending = [...replies];
  const fetcher = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    calls.push({
      url: String(input),
      method: init?.method ?? 'GET',
      cache: init?.cache,
      ...(typeof init?.body === 'string' ? { body: init.body } : {}),
    });
    if (init?.signal?.aborted) {
      throw new DOMException('aborted', 'AbortError');
    }
    const reply = pending.shift();
    if (reply === undefined) {
      throw new Error(`unexpected request to ${String(input)}`);
    }
    if (reply instanceof Error) {
      throw reply;
    }
    const hasBody = reply.body !== undefined && reply.status !== 204;
    return new Response(hasBody ? JSON.stringify(reply.body) : null, {
      status: reply.status,
    });
  };
  return { fetch: fetcher as typeof fetch, calls };
}
