# DomainTrips JavaScript client

Official JavaScript and TypeScript client for the [DomainTrips API](https://domaintrips.com/docs): digital infrastructure intelligence for WHOIS, DNS, SSL, email, security and SEO checks on any domain, URL or IP. Graded checks return a score, a letter grade and findings with plain fixes.

No dependencies. Works in Node.js 18+, Bun and Deno. Types included.

## Install

```bash
npm install domaintrips
```

## Quick start

Create a free API key at https://domaintrips.com/api-keys and set it as `DOMAINTRIPS_API_KEY`, or pass it to the client.

```js
import { DomainTrips } from 'domaintrips';

const client = new DomainTrips(); // reads DOMAINTRIPS_API_KEY

const res = await client.whoisLookup('github.com');
console.log(res.data.registrar.name, 'expires', res.data.dates.expires);
```

## Any tool

`call` runs any DomainTrips tool by its name, with the same input as the REST API:

```js
const res = await client.call('security-headers', { url: 'https://github.com' });
console.log(res.data.grade);
```

Shortcuts are included for `whoisLookup`, `dnsLookup`, `sslChecker` and `ipLookup`. Every tool, its input and its live price are listed in the [API docs](https://domaintrips.com/docs) and the [unit list](https://api.domaintrips.com/v1/market/catalog).

## Results

| Field | Meaning |
|---|---|
| `data` | The tool's answer. |
| `cached` | Whether the answer came from a short cache. |
| `credits` | Credits charged and your remaining balance. |
| `requestId` | Quote it when you contact support. |

## Errors

Any answer other than HTTP 200 throws `DomainTripsError` with `status`, `code`, `message` and, after a rate limit, `retryAfter` in seconds. Failed calls are never charged.

```js
import { DomainTripsError } from 'domaintrips';

try {
  await client.sslChecker('github.com');
} catch (err) {
  if (err instanceof DomainTripsError && err.retryAfter) {
    // wait err.retryAfter seconds, then retry
  }
}
```

## Options

```js
const client = new DomainTrips(process.env.DOMAINTRIPS_API_KEY, {
  userAgent: 'my-app/1.0',
  timeoutMs: 60000,
});
```

Keep your API key on the server. Do not ship it in browser code.

## Monitoring

The same API key also gives you domain and website monitoring through the DomainTrips API: domain and SSL expiry reminders, uptime checks, alerts and webhooks. See https://domaintrips.com/docs.

## Links

- Website: https://domaintrips.com
- API docs: https://domaintrips.com/docs
- Python client: https://github.com/DomainTrips/domaintrips-python
- Go client: https://github.com/DomainTrips/domaintrips-go
- MCP server for AI assistants: https://github.com/DomainTrips/domaintrips-mcp
- Support: support@domaintrips.com

## License

MIT
