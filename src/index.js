export const DEFAULT_BASE_URL = 'https://api.domaintrips.com/v1';
const VERSION = '0.1.0';
const TOOL = /^[a-z0-9-]{1,80}$/;

export class DomainTripsError extends Error {
  constructor(message, { status = 0, code, requestId, retryAfter, body } = {}) {
    super(message);
    this.name = 'DomainTripsError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.retryAfter = retryAfter;
    this.body = body;
  }
}

function envKey() {
  return typeof process !== 'undefined' && process.env ? process.env.DOMAINTRIPS_API_KEY : undefined;
}

export class DomainTrips {
  #key;
  #base;
  #timeout;
  #fetch;

  constructor(apiKey, options = {}) {
    const key = String(apiKey ?? envKey() ?? '').trim();
    if (!key) {
      throw new DomainTripsError('An API key is required. Create one at https://domaintrips.com/api-keys');
    }
    this.#key = key;
    this.#base = String(options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.#timeout = options.timeoutMs ?? 120000;
    this.#fetch = options.fetch ?? globalThis.fetch;
    if (typeof this.#fetch !== 'function') {
      throw new DomainTripsError('No fetch implementation found. Use Node 18 or newer, or pass options.fetch.');
    }
    this.userAgent = options.userAgent ? `${options.userAgent} domaintrips-js/${VERSION}` : `domaintrips-js/${VERSION}`;
  }

  async call(tool, input = {}, { signal } = {}) {
    const name = String(tool ?? '').trim();
    if (!TOOL.test(name)) throw new TypeError(`Invalid tool name: ${JSON.stringify(tool)}`);

    const timeout = AbortSignal.timeout(this.#timeout);
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-API-Key': this.#key,
    };
    if (typeof window === 'undefined') headers['User-Agent'] = this.userAgent;

    let res;
    try {
      res = await this.#fetch(`${this.#base}/tools/${name}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(input ?? {}),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
    } catch (err) {
      throw new DomainTripsError(`Could not reach the DomainTrips API: ${err?.message ?? err}`);
    }

    const text = await res.text();
    let payload;
    try {
      payload = text ? JSON.parse(text) : {};
    } catch {
      payload = undefined;
    }

    if (!res.ok) {
      const retry = res.headers.get('Retry-After');
      throw new DomainTripsError(payload?.error || `Request failed (HTTP ${res.status}).`, {
        status: res.status,
        code: payload?.code,
        requestId: payload?.request_id,
        retryAfter: retry && /^\d+$/.test(retry) ? Number(retry) : undefined,
        body: text || undefined,
      });
    }
    if (!payload) throw new DomainTripsError('The API returned a response that is not JSON.', { status: res.status });

    return {
      data: payload.data,
      cached: Boolean(payload.cached),
      credits: payload.credits,
      requestId: payload.request_id,
    };
  }

  whoisLookup(domain, opts) {
    return this.call('whois-lookup', { domain }, opts);
  }

  dnsLookup(domain, type, opts) {
    return this.call('dns-lookup', type ? { domain, type } : { domain }, opts);
  }

  sslChecker(host, opts) {
    return this.call('ssl-checker', { host }, opts);
  }

  ipLookup(query, opts) {
    return this.call('ip-lookup', { query }, opts);
  }
}

export default DomainTrips;
