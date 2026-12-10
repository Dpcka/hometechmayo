HOME TECH — MARKDOWN CONTENT NEGOTIATION

Source and build
- Run npm run build after changing public HTML, sitemap.xml, project data or the
  approved pricing catalogue. npm run check:markdown checks generated freshness.
- server/markdown/public-pages.generated.mjs is derived output, not a second manual
  catalogue. It is tracked so the existing Pages Git build (empty build command)
  can compile it without a dashboard/build configuration change.
- Source HTML is converted during generation. Runtime does not parse HTML or use
  paid AI/browser conversion APIs. All prices/options come from existing HTML and
  js/pricing-catalogue.mjs; the existing price/page regression tests enforce consistency.
- _routes.json retains /api/* and /admin/* and includes exactly the 13 current
  public content paths. Assets, robots.txt and sitemap.xml remain static.

Request behaviour
- Explicit Accept: text/markdown with positive valid q selects Markdown.
- Default browser headers and text/markdown;q=0 retain normal HTML.
- HEAD negotiates the same headers and sends no body.
- Existing redirects, non-200/authentication/error responses and non-HTML output
  pass through. Private/API paths and write methods never convert.
- Browser HTML bytes and security headers are preserved. Public HTML and Markdown
  both set Vary: Accept and no-store for browser, CDN and Cloudflare CDN caches.
  This deliberately avoids relying on arbitrary Vary cache keys at Cloudflare.
- Markdown strips HTML validators/ranges/encoding/digests, sets UTF-8 MIME type,
  canonical Link and Content-Signal: search=yes,ai-input=yes,ai-train=no.
- x-markdown-tokens is an explicit estimate: ceil(UTF-8 bytes / 4), marked by
  x-markdown-tokens-estimated: true. It is not a model-specific or billing count.
- Calculator noindex metadata remains noindex in the Markdown response header.

Public reviews and privacy
- Home and /reviews retrieve only the existing anonymous public review projection
  through REVIEWS_SERVICE. No customer submissions, moderation or notification
  calls occur. Original request cookies, JWTs, user queries and auth never forward.
- Only public name, rating, text, category label, date and canonical public review
  links are emitted. No internal API URLs, private original image keys, emails,
  internal notes or environment values enter Markdown. Photographs remain reachable
  through the canonical public review page and existing approved image controls.
- At most five pages / 100 published reviews are rendered per response. Any further
  published reviews are linked, not represented as a complete list.
- Review JSON is capped at 512 KiB per page; each fetch has a two-second timeout.
  Service failure leaves existing Google/Bark content available and reports the
  Website Reviews section unavailable. Neither representation is cached, so hiding
  a review is respected on the next request.

Deployment
- Use the existing GitHub main -> Cloudflare Pages workflow after validation.
- No new Worker, binding, D1/R2 resource, database migration, secret or plan change.
- Existing Reviews Worker, admin JWT/Origin/CSRF, quote/Q-SITE, Turnstile, consent,
  analytics, robots.txt, sitemap.xml, notifications, retention and Cron stay intact.
- Pages Functions share the existing Workers Free allowance (100,000 requests/day).
  Routed HTML requests count too; assets outside the routes stay unlimited static.
  No paid service or automatic plan upgrade is configured.
- Rollback is a Pages-only rollback to the last good deployment. No database or
  object-store rollback is needed or permitted for this feature.

Validation
- npm test (includes generation, negotiation, privacy and existing regressions).
- npm run build; npm run check:markdown.
- Wrangler pages functions build functions --outdir work/markdown-pages-build.
- Local runtime: use existing production compatibility date 2026-07-14, no remote
  bindings; node scripts/test-markdown-http.mjs targets localhost only.
- Production: alternate HTML/Markdown on the same URLs and check Vary/no-store,
  media types, canonical, noindex, approved review content and private route denial.
- Official Cloudflare Agent Readiness diagnostic:
  POST https://isitagentready.com/api/scan
  JSON body: {"url":"https://hometechmayo.ie"}
  Expected: checks.contentAccessibility.markdownNegotiation.status = pass.

References
https://isitagentready.com/.well-known/agent-skills/markdown-negotiation/SKILL.md
https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/
https://developers.cloudflare.com/pages/functions/pricing/
