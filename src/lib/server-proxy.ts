import { NextResponse } from 'next/server';

export interface ProxyRequestInit extends Omit<RequestInit, 'body'> {
  body?: BodyInit | null;
  json?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
}

export interface ProxyResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: unknown;
  headers: Headers;
}

const DEFAULT_AGENT_BASE = 'http://127.0.0.1:8001';
const DEFAULT_BACKEND_BASE = 'http://127.0.0.1:5000';
const DEFAULT_ADK_BASE = 'http://127.0.0.1:8001';

const AGENT_ENV_KEYS = [
  'AGENT_BACKEND_URL',
  'AGENT_API_BASE_URL',
  'BACKEND_AGENT_URL',
  'NEXT_PUBLIC_AGENT_BACKEND_URL',
];

const BACKEND_ENV_KEYS = [
  'BACKEND_URL',
  'API_BASE_URL',
  'NEXT_PUBLIC_BACKEND_URL',
];

const ADK_ENV_KEYS = [
  'ADK_BASE_URL',
  'NEXT_PUBLIC_ADK_BASE_URL',
];

function resolveBaseUrl(envKeys: string[], fallback: string): string {
  for (const key of envKeys) {
    const value = process.env[key];
    if (value) {
      const trimmed = value.trim();
      if (trimmed) {
        return trimmed.replace(/\/+$/, '');
      }
    }
  }
  return fallback;
}

function buildUrl(base: string, path: string, query?: Record<string, string | number | boolean | undefined>): URL {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  const url = new URL(normalizedPath, normalizedBase);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) {
        continue;
      }
      url.searchParams.set(key, String(value));
    }
  }

  return url;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    return response.json();
  }

  return response.text();
}

async function executeProxy(
  envKeys: string[],
  fallback: string,
  path: string,
  init: ProxyRequestInit = {},
): Promise<ProxyResult> {
  const base = resolveBaseUrl(envKeys, fallback);
  const url = buildUrl(base, path, init.query);
  const headers = new Headers(init.headers);

  let bodyInit: BodyInit | undefined;
  if (init.json !== undefined) {
    bodyInit = JSON.stringify(init.json);
    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/json');
    }
  } else if (init.body) {
    bodyInit = init.body as BodyInit;
  }

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      body: bodyInit,
    });

    const payload = await parseResponseBody(response);
    if (response.ok) {
      return {
        ok: true,
        status: response.status,
        data: payload,
        headers: response.headers,
      };
    }

    return {
      ok: false,
      status: response.status,
      error: payload,
      headers: response.headers,
    };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      error: error instanceof Error ? error.message : 'Upstream request failed',
      headers: new Headers(),
    };
  }
}

export async function proxyAgent<T = unknown>(path: string, init?: ProxyRequestInit): Promise<ProxyResult<T>> {
  return executeProxy(AGENT_ENV_KEYS, DEFAULT_AGENT_BASE, path, init) as Promise<ProxyResult<T>>;
}

export async function proxyBackend<T = unknown>(path: string, init?: ProxyRequestInit): Promise<ProxyResult<T>> {
  return executeProxy(BACKEND_ENV_KEYS, DEFAULT_BACKEND_BASE, path, init) as Promise<ProxyResult<T>>;
}

export async function proxyAdk<T = unknown>(path: string, init?: ProxyRequestInit): Promise<ProxyResult<T>> {
  return executeProxy(ADK_ENV_KEYS, DEFAULT_ADK_BASE, path, init) as Promise<ProxyResult<T>>;
}

export function agentUrl(path: string, query?: Record<string, string | number | boolean | undefined>): string {
  const base = resolveBaseUrl(AGENT_ENV_KEYS, DEFAULT_AGENT_BASE);
  return buildUrl(base, path, query).toString();
}

export function adkUrl(path: string, query?: Record<string, string | number | boolean | undefined>): string {
  const base = resolveBaseUrl(ADK_ENV_KEYS, DEFAULT_ADK_BASE);
  return buildUrl(base, path, query).toString();
}

export function proxyResultToNextResponse(result: ProxyResult): NextResponse {
  if (result.ok) {
    return NextResponse.json(result.data ?? {}, { status: result.status });
  }

  const errorPayload = typeof result.error === 'string'
    ? { error: result.error }
    : result.error && typeof result.error === 'object'
      ? result.error
      : { error: 'Upstream request failed' };

  return NextResponse.json(errorPayload, { status: result.status || 500 });
}
