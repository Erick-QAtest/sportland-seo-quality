# Sportland SEO Quality

Playwright + TypeScript quality framework for the SEO and storefront behavior of a live Shopify store: [sportlandmx.com](https://sportlandmx.com), a sneaker store in Mexico that also serves the US and German markets.

Every pull request to `main` has to pass a required quality gate before it can be merged.

## Why it exists

Shopify serves a different version of the store depending on where the visitor is. A GitHub Actions runner is not a visitor in Mexico, so CI was getting the US market: English labels and `/en-us/` in every URL. Tests that passed locally failed in CI, and loosening them to accept both versions would make them pass without telling which store was tested.

This framework pins the environment instead of loosening the assertions:

```ts
// tests/setup/mexico-market.setup.ts (excerpt)
await page.request.post(`${BASE_URL}/localization`, {
  form: { country_code: 'MX', language_code: 'es', /* ... */ },
});
await page.goto(BASE_URL);
expect(new URL(page.url()).pathname,
  'Shopify mantuvo el mercado de Estados Unidos').not.toMatch(/^\/en-us(?:\/|$)/);
await page.context().storageState({ path: marketState });
```

A setup project selects the Mexico market, fails if Shopify keeps the US one, and saves the state. Every browser project depends on it and starts from that state, with `es-MX` locale and `America/Mexico_City` time zone.

## What it checks

| Folder | What it covers | Network |
|---|---|---|
| `tests/unit` | Sitemap parser, URL sampler, HTTP auditor, severity policies, governance rules | None |
| `tests/mock` | DOM extractors against controlled HTML | None |
| `tests/governance` | Contract on the SEO governance decisions file; locked business decisions can't change silently | None |
| `tests/seo` | Metadata, headings, indexability, robots.txt, sitemap contract, internal linking | Live store |
| `tests/smoke`, `tests/integration` | Product UI and size variants from a buying guide | Live store |
| `tests/audit` | Recursive sitemap discovery, sitemap health and redirects, international signals (`lang`, canonical, `hreflang`, `x-default`) across MX, US and DE | Live store, on demand |
| `tests/flows` | Critical business flow: article → related products → cart | Live store, scheduled |

## Architecture

- **Observation, evidence and decision are separate.** Extractors turn a page into a neutral snapshot, auditors evaluate it against a policy, and only `error` severity blocks the gate. Warnings are reported, not hidden.
- **`services/`** holds the extractors, auditors and an injectable HTTP transport, so the logic is unit-tested without hitting the store.
- **`pages/`** holds the page objects; **`tests/fixtures/`** injects one of them into its specs through a Playwright custom fixture.
- **`data/`** holds routes, linking rules and the governance decisions file. The CSV mapping is the single source of truth for the critical flow.

## Quality gate

The `Chromium · México` check runs on every push and pull request to `main`. It is enforced by a repository ruleset:

- Required status check: `Chromium · México`
- Pull request required, and the branch must be up to date before merging
- Force pushes and branch deletion blocked
- No bypass list

The gate runs `npx playwright test --project=chromium`, which includes the unit tests, the market setup and the browser regression suite. Evidence (HTML report, traces on retry) is uploaded as a build artifact.

## Critical flows against production

`.github/workflows/critical-flows.yml` runs the business flows daily at 07:00 Mexico City time and on demand.

- `--workers=2` and `--retries=1`: few parallel requests, because more retries multiply traffic exactly when Shopify is already rate limiting.
- One run at a time (`concurrency` group) to avoid stacking requests.
- `429` responses are handled in one place, respecting `Retry-After` with a cap.
- The flow stops at the cart. It never goes to checkout or places an order.

## Run it locally

```bash
npm ci
npx playwright install chromium

# Same scope as the CI gate
npx playwright test --project=chromium

# Other projects
npx playwright test --project=unit
npx playwright test --project=sitemap-audit
npx playwright test --project=critical-flows
```

## Docs

Internal docs and code comments are in Spanish.

- [`docs/quality-gate.md`](docs/quality-gate.md): how the gate protects `main`
- [`docs/seo-007-international-signals.md`](docs/seo-007-international-signals.md): international SEO module

## Author

Noe Cortés, QA Automation Engineer. Portfolio: [noe-cortes.lovable.app](https://noe-cortes.lovable.app)
