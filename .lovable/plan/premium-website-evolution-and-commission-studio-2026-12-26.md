# Premium website evolution and commission studio

## Goal and boundaries
Evolve this existing site into a quiet editorial brand and personal commission studio. Preserve free reading, private writing and shelves, safety information, existing films, Volume 1 R149, purchase access, gift paths, subscriptions, sign-in and phone installation. Use the supplied artwork and HTML as design references only, never their fictional actions or embedded film.

Planning only until approval. No schema changes, uploads to public storage, checkout activation, publishing or domain changes during this audit. Implement in small reviewable commits; owner reviews preview before publishing. Lovable Cloud schema/data changes affect the shared live service immediately, so each migration needs separate readiness checks even while the website stays in preview.

## Confirmed current state
- The app uses TanStack Start with the existing route files named in the brief, including film/email administration. There are no /create, commission account or commission admin route files in the inspected list.
- Homepage reuses AppLayout, HomepageFilm, category/note data and DailyLetterSignup, but repeats several Volume 1 sections. Its metadata points to /og-image.png; verify that image before replacement.
- Public film data contains the published Somewhere, This Christmas release. Existing film delivery checks published access, private storage and verified media. Reuse the existing player, read-only letter, sharing and timestamp-driven feature source. Preserve the approved homepage feature expiry of 1 January 2027; afterwards retain the permanent film page/library.
- Lovable Cloud contains notes/reflections, user_roles, film tables, subscribers/email logs, Volume 1 access, feedback and waitlist; no commission tables appear in the inspected schema. The existing film-media bucket is private.
- Existing administrator operations use verified account middleware plus user_roles checks. Reuse that authorization, not a new PIN or typed-email gate.
- Volume 1 checkout resolves to the existing Selar product. The unlock page contains client-side fallback codes, and the reader checks a browser storage flag. This is a purchase-access risk, not server-enforced entitlement protection; do not remove it abruptly or lock out buyers.
- Quiet-letter signup stores subscriptions and queues confirmation mail, but its UI treats stored-only success as inbox confirmation. The inspected send log contains pending/dead-letter entries and no sent entry. Delivery and morning sending must be verified before claiming they are operational.

## Phase 1 — Visual preview and public studio introduction
1. Baseline key public and protected paths before edits. Compare the supplied prototype, logo and sealed-envelope/collection photographs with the current pages.
2. Reuse AppLayout and existing semantic tokens; introduce the approved navy, parchment, ink, burgundy and gold palette, full-name badge, licensed heading/body fonts and accessible focus styles. Use CDN asset pointers for app media, with a genuine padded favicon. Preserve logo proportions.
3. Refine header/footer navigation without conflicting phone menus or obscured controls. Retain contact hello@thenoteyouneeded.today, feedback, safety/support, account, gift and install access.
4. Replace the homepage's competing sections with: split photographic hero and two clear journeys; compact real featured film; three commission formats; curated feelings and all-feelings link; actual Today's Note; one complete Volume 1 presentation and preview; morning ritual; sharing/gifting; quiet studio enquiries; footer. Preserve working Keep, Send quietly and Write actions.
5. Add /create with product descriptions, included deliverables, confirmed launch prices: Personal Note R129, Your Words in Motion R199, Signature Film R349, real public film samples and a functional studio contact link for general enquiries, not private story collection. Use “Availability confirmed after your request”, with no public weekly number or fixed turnaround. No fake form success or unconfigured checkout. Real order intake remains closed until the owner explicitly approves privacy, terms and retention wording and Phase 2 safeguards are ready.
6. Repair public sharing artwork using approved imagery. No public metadata for private paths. Review the visual preview before proceeding.

## Phase 2 — Real request intake, studio desk and approval
1. Use the confirmed R129/R199/R349 launch prices and “Availability confirmed after your request”; publish no weekly capacity number or fixed turnaround. Confirm each delivery date individually. Custom commissions launch as requests only, as confirmed by the owner. Before opening real intake, obtain owner approval of privacy, terms and retention wording; no retention duration is assumed. Verify sign-in and operational email delivery independently.
2. Add server-authoritative products and prices, signed-in four-step intake, transactional deduplicated submission, genuine reference and /account/commissions. Never put brief text in browser storage, URLs, logs or metadata. Keep inputs transient and warn before losing unsent work. Promotional consent remains separate and off by default.
3. Accept requests only: studio confirms acceptance, quote, due date and next action. No checkout, payment collection or manual payment-verification controls at initial launch; payment activation needs separate owner approval. Reuse Volume 1 Selar unchanged.
4. Add protected /admin/commissions with real counts/paginated queues, order details, quote/due-date management, rejection/cancellation, audited manual payment verification where approved, draft versions and explicit customer approval/change requests.
5. Enforce a server-side transition map. Production requires verified payment and approval of the current exact version. A new substantive draft clears approval. Model unsupported refund operations as requests only, not completed refunds.
6. Send operational notifications only after delivery verification; generic subjects, no private story. On mail failure retain the on-screen reference and record failure truthfully.

## Phase 3 — Private production assets and recipient opening
Reuse bounded MP4 validation and immutable storage principles, not the public film library. Add private per-order asset uploads, validated H.264 MP4 <=90 seconds with vertical/square variants, readable text and Personal Note image deliverables. Verify codec, dimensions, size and integrity; use externally produced authorized soundtrack and films. Do not run native rendering tools in the deployed service.

Issue hashed, opaque, expiring, revocable recipient links for final approved assets only. Authorize every media request; generic branded metadata, noindex, no public directory or order details. Recipient explicitly opens, watches/reads, replays and downloads authorized files. Sender copies/shares the link; explain forwarding risk. Delivery is an explicit audited action, not automatic.

## Phase 4 — Enquiry-only future offers
After initial studio validation, consider /organisations and genuine interest/enquiry forms for Open When Letters, Letters of Legacy and From All of Us. No collaborative uploads, timed delivery, subscription plans or invented inventory.

## Proposed migrations and technical details
Adapt exact SQL after inspecting columns, grants and constraints again immediately before migration:
- Phase 2: commission_products (price in integer minor units, ZAR, enabled flag, deliverables); commission_orders (owner identity, product, minimized private brief, quote snapshot, requested/confirmed dates, status, idempotency key); commission_draft_versions (immutable exact text/version, explicit approval record); commission_events (actor, transition, timestamp, non-sensitive evidence reference).
- Phase 3: commission_assets (order, immutable path, version, kind/aspect, verified metadata); commission_recipient_tokens (hash, final authorized package/version, expiry, revocation). A separate private commission bucket with opaque per-order paths.
- Default-deny RLS and least-privilege grants. Owners read only their orders/authorized drafts/assets; verified administrators manage through validated server operations. No public commission SELECT, no customer mutation of price/payment/status/approval targets. Public product information contains no private briefs.
- Transactional submission and transition functions enforce ownership, dedupe, current draft and payment prerequisites. RPC privileges are restricted; UI gates are never authorization. Session/private responses use no-store.
- Reuse TanStack server functions, existing Cloud authentication/user_roles, query loaders and invalidation; no replacement framework, new profiles table or workflow polling.
- Abuse protection: validated bounded input, verified account, dedupe and transaction constraints. Lovable Cloud has no standard request-rate-limit primitive; an ad-hoc limiter requires explicit owner agreement to its trade-offs before implementation. Do not label dedupe as rate limiting.
- Payment webhooks are conditional future work for an approved provider: signature, amount/currency/reference checks and idempotency. Never trust checkout redirects.

## Separate legacy entitlement proposal
Audit current redemption rules, buyer code mapping and reader content delivery. Propose server-backed entitlements and protected chapter reads with a verified migration path for existing buyers. Browser flags alone cannot prove purchase. Provide recovery and owner-reviewed cutover; preserve checkout and buyer access meanwhile. No exposed fallback codes or credentials in reports.

## Risks and approval dependencies
- Shared layout/tokens can affect every existing page: regression review before release.
- Film feature expiration must not make the permanent film disappear.
- Mail enqueue is not delivery; check confirmation, unsubscribe and actual morning process before promises.
- No public capacity number is approved; availability and delivery dates are confirmed individually. Real intake stays closed pending owner-approved privacy, terms and retention wording. Payment setup is deferred. No fabricated policies, turnaround or bank details.
- Bearer recipient links can be forwarded; revoke/expire on the server and serve only the final authorized package.
- Purchase access migration is separate from the visual refresh and must not strand existing customers.

## Acceptance tests
- At 320, 390, 768, 1024 and 1440 px: no overflow/cropped lettering, visible CTAs, keyboard/focus, readable contrast, reduced motion, unobstructed phone controls and optimized image loading.
- Free flow: today's actual note, all feelings, keep/share/write/reflection/shelf; existing public URLs, collection preview/checkout/gift and entitled reader remain usable.
- Real film plays/pauses/replays without autoplay sound or cropping; equivalent letter, share links and seasonal expiry work.
- Submission creates one real order; forged client prices, duplicate requests and invalid input fail safely. No private brief in logs/storage/metadata.
- Customer A cannot read/change customer B's order, draft, asset or payment; signed-out/non-admin direct requests fail closed. Test RLS/grants and storage endpoints, not just screens.
- Exact-version approval/change requests and new drafts enforce renewed approval; production blocked without payment and approval.
- Invalid/oversized/over-90-second media rejected. Expired/revoked/wrong tokens denied; recipient sees only final authorized assets.
- Payment verified only by approved mechanism; email delivery checked before claiming sent. Error/empty states are genuine.
- Run existing tests plus small rule tests, current platform typecheck and scoped lint. Report remaining configuration and obtain owner route-by-route preview approval before publishing.
