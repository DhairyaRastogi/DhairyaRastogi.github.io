# Transform with Puja | Publishing handoff · 16 December 2026

Use this full package in place of previous patches. It contains the India edition at /, the English international edition at /international/ and one appointment system. Only public/ is served. Keep this file, test files, private keys and any private owner instructions outside that directory.

## Claude’s assignment

1. Inspect DhairyaRastogi/DhairyaRastogi.github.io and preserve changes since 12e2c92012a8ce11da583d3e08f4b93a16b92604. Work on a new branch. Preserve the existing GitHub Actions workflow. Merging to main publishes static assets to Pages, which cannot serve this diary. Use a Cloudflare Worker with Static Assets and a SQLite-backed Durable Object on one HTTPS origin. Do not replace the current site or change DNS until the owner approves the cutover.
2. Run the checks below. Create a new staging deployment in the approved account. Keep staging separate from live records. Do not enable paid features without permission. Use synthetic details only. No real appointment, client mail, charge or external notification belongs in these tests.
3. Return both staging links, the management link, the commit, test results, unavailable features and the rollback plan to Dhairya. Verify real device behaviour before recommending launch. Keep search indexing off on the original preview and staging. Never include owner credentials in chat or a commit.
4. Once cleared for launch, prepare the production build for the approved canonical domain. Include approved business disclosures. Connect the domain, test the published path end to end and return the three HTTPS URLs. Keep all tests and documentation outside the static directory.

## Checks from the extracted folder

Use Python 3.10+ and Node 24+ with node:sqlite. The public site needs no client build dependencies. Use a current Wrangler installation for deployment. The local Worker tests were run with workerd 1.20261210.1 and the CLI build with Wrangler 4.174.0. On a supported Mac or Linux machine with workerd on PATH use the following commands.

    python3 verify.py
    node test-interactions.cjs
    node test-interactions.cjs --world
    node test-planner.cjs
    node test-calendar.mjs
    node test-care.mjs
    node --check worker.mjs
    node --check test-browser.cjs
    workerd test -d testdata="$(mktemp -d)" test-worker.capnp
    npx wrangler deploy --dry-run

The workerd test runs without ports or remote resources. It uses a fresh temporary SQLite database. If using local npm development dependencies, the workerd command is also available through node_modules/.bin/workerd.

## Stage, then test

Use a fresh output path and replace the example values. The preparation script validates content, sets canonical and sharing URLs, checks the sitemap and regional alternates, and copies only deployment files. No build command deploys anything. Each Worker name has its own diary. Preserve the Diary class, existing migrations, shared object ID and binding when upgrading.

    python3 prepare.py https://review-name.account.workers.dev ../puja-stage --worker review-name
    cd ../puja-stage
    npx wrangler deploy --dry-run
    npx wrangler deploy
    npx wrangler secret put PUJA_OWNER_KEY

Use a freshly generated 32-byte random key stored securely. The Worker requires at least 32 characters. Enter it through the secure prompt. Use a unique staging credential and a different production credential. Before configuration the API returns 503. Protect /manage and /manage/* with Cloudflare Access as an extra layer on the permanent deployment. Do not put /api/diary behind a sign-in prompt. Do not log request bodies, authorisation headers or receipts. Confirm no extra analytics, email obfuscation or scripts are injected by the host.

From the original source folder run the included browser suite against an isolated empty test instance only, before adding access redirects. It uses the real HTML controls in Chromium and WebKit, synthetic requests, a support withdrawal, time-zone conversion, stale-slot checks, four widths and image decoding. It removes its test data on success. An interrupted run needs manual cleanup. Keep optional alerts off here. Supply PUJA_TEST_KEY through a secure local environment prompt. It must be the test instance key. Never put credentials in command history. Use the actual bare origin with no trailing slash.

    npm install --no-save --package-lock=false playwright
    npx playwright install chromium webkit
    PUJA_TEST_ORIGIN=https://review-name.account.workers.dev PUJA_EMPTY_TEST_DIARY=yes node test-browser.cjs

Then unset PUJA_TEST_KEY. Check iPhone Safari, Android Chrome, keyboard navigation, screen reader feedback, 200% zoom, captions, WhatsApp and mail drafts, consent, listening history deletion and the reminder download. Confirm critical headers, no third-party requests on first load, 404 responses, legacy redirects and the daily 01:20 UTC cleanup job. Verify that PDFs or receipts containing client information are never in public assets. If testing locally, run Wrangler dev with a disposable local key and no remote bindings.

## Before opening to clients

- Confirm the intended service provider, public business address and grievance contact with Puja and counsel. Confirm applicable business, tax, trade name and registration disclosures. Do not publish a home address, private identifier or unverified credential. Optional --business accepts a separate JSON object with public string fields provider, business_address, grievance_contact and registrations. The build writes these fields visibly on public pages. Do not include secrets or private records. Keep the source JSON outside this repository. Review the privacy and terms pages against actual host, access layer, provider locations, retention and client processes.
- Confirm ₹3,000 coaching, ₹1,499 meditation, the eight-week group fee and availability, the approved ₹35,000 RTT programme, group arrangements, 24-hour notice, one flexible move and a full refund if Puja cancels. Agree treatment of partial programme delivery, late cancellations and applicable local consumer rights. Approve regional estimates before publication. Payments are arranged after a written quote. No checkout, payment account or automatic refunds are connected. Verify the merchant and applicable taxes before accepting money.
- Have a qualified adviser check which jurisdictions and services are covered by professional permissions and insurance, safeguarding and referral processes, hypnosis and informed consent, cross-border processing, private recording delivery, complaints and withdrawal procedures. International RTT stays enquiry-only. Request permission covers the appointment enquiry alone. Review any changes with Puja and version consent text consistently in the calendar, clients and tests.
- The owner has confirmed rights to original images, videos and published testimonials. Keep permission records securely. The AI-assisted homepage portrait is disclosed on About. Keep the original talk in its spiritual context. Confirm source rights for any new media. Avoid unsupported treatment or outcome claims.
- A site launch requires real owner-managed availability. No sample dates are published. Puja can add an 8 am start or times fitting between 10 am and 7 pm Delhi time. Publish only times she will honour.

## Production

Run from the extracted folder. Replace example.org and the Worker name. Use the approved public business details where appropriate. Omit --business only after reviewing disclosure obligations. For a fresh release directory choose a new path. Keep the same production Worker name for future revisions.

    python3 prepare.py https://example.org ../puja-live --worker puja-live --production --business ../approved-public.json
    cd ../puja-live
    npx wrangler deploy --dry-run

The production configuration disables workers.dev and preview URLs. After approval deploy via Wrangler, set PUJA_OWNER_KEY on the production Worker and configure the approved custom domain in the Cloudflare dashboard. Preserve existing domain email records. Use one canonical HTTPS host and redirect the other host if controlled. Do not change nameservers, delete previous content or swap the main domain without approval. Keep a rollback copy of the previous routes, deployment version and data backup. If necessary restore the prior route and Worker version without deleting the diary.

Optional owner inbox reminders require a verified sender and verified recipient in Cloudflare Email Service. Only use --owner-alerts with a configured account. Set ALERT_FROM and ALERT_TO as Worker secrets via Wrangler and test with the owner’s permission. This sends at most one generic reminder per hour to the owner, with no client or service details. There is no automatic client email. A failed alert never cancels the request. Monitor the dashboard daily even if alerts are active.

Confirm both homepages, /book/, /international/book/, /help/, /manage/ and actual API status. Verify the production canonical host and no global noindex headers. Keep noindex on /manage/, API responses and 404s. Confirm the sitemap contains 98 canonical URLs, submit /sitemap.xml to search tools and monitor for errors. Old service URL redirects in public/_redirects only work on hosts serving this build. Map any separate old domain explicitly with owner approval. Do not run the destructive staging test against production.

## Daily diary routine

Open /manage/ on a private device, enter the owner key and log out when done. The dashboard signs out after 15 minutes without a successful server action. Check requests and complaints every day. Agree suitability, location, fee and terms privately. Resolve competing requests before reserving one. Reserve time hides it in both editions. Draft confirmation opens a message for you to check, add joining details to and send. Cancellation keeps the time blocked until explicitly reopened. For a move, secure the replacement slot before releasing the original. For WhatsApp bookings block the time manually.

For RTT publish the two two-hour dates together, within a week. Add separate private 30-minute blocks for the two weekly follow-ups. Agree the personal recording and the 21-day listening plan outside the website. Never store case history, recordings or payment credentials in the calendar.

Support requests have an on-screen receipt. Record the original notice time. Send an acknowledgement and copy promptly, aim for 48 hours and resolution within a month, and observe any shorter applicable deadline. Verify identity before releasing details or changing a booking. Keep only required records securely before closing a ticket. A valid withdrawal does not require discretionary approval. Handle refunds directly through the payment provider. Review unresolved issues before the 90-day support expiry.
