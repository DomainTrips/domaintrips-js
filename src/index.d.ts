export declare const DEFAULT_BASE_URL: string;

export interface Credits {
  charged: number;
  remaining?: number;
}

export interface Result<T = any> {
  /** The tool's answer. */
  data: T;
  /** Whether the answer came from a short cache. */
  cached: boolean;
  /** Credits charged and your remaining balance. */
  credits?: Credits;
  /** Quote it when you contact support. */
  requestId?: string;
}

export interface ClientOptions {
  /** Defaults to https://api.domaintrips.com/v1 */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to 120000. */
  timeoutMs?: number;
  /** Your application name, added to the User-Agent header. */
  userAgent?: string;
  /** A custom fetch implementation. */
  fetch?: typeof fetch;
}

export interface CallOptions {
  signal?: AbortSignal;
}

/** Thrown when the API answers with a status other than 200. Failed calls are not charged. */
export declare class DomainTripsError extends Error {
  status: number;
  code?: string;
  requestId?: string;
  /** Seconds to wait before retrying, after a rate limit. */
  retryAfter?: number;
  body?: string;
}

export declare class DomainTrips {
  /** Reads the key from `apiKey` or the DOMAINTRIPS_API_KEY environment variable. */
  constructor(apiKey?: string, options?: ClientOptions);
  readonly userAgent: string;
  /** Runs any DomainTrips tool by name, for example "whois-lookup". */
  call<T = any>(tool: string, input?: Record<string, unknown>, options?: CallOptions): Promise<Result<T>>;
  whoisLookup<T = any>(domain: string, options?: CallOptions): Promise<Result<T>>;
  dnsLookup<T = any>(domain: string, type?: string, options?: CallOptions): Promise<Result<T>>;
  sslChecker<T = any>(host: string, options?: CallOptions): Promise<Result<T>>;
  ipLookup<T = any>(query: string, options?: CallOptions): Promise<Result<T>>;
}

export default DomainTrips;
