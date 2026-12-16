# Transform with Puja · Two editions and one diary

This package replaces the previous international patch. It includes the complete static content, a shared calendar backend and verification tools. It is based on the GitHub Pages review at 12e2c92012a8ce11da583d3e08f4b93a16b92604. Preserve subsequent work, the existing review workflow and noindex. Do not change DNS or the original site. Do not copy private documents into public/.

## Route map

- India at / and international at /international/
- Programme details at /sessions/rtt/ and /international/sessions/rtt/
- Calendars at /book/ and /international/book/
- Direct India RTT intake at /book/?session=rtt
- One shared schedule at /manage/ and one same-origin endpoint at /api/diary

## For Claude or the person deploying

1. Use a separate review deployment with Cloudflare Workers, Static Assets and a SQLite-backed Durable Object. The existing GitHub Pages workflow can publish a read-only website preview. It cannot host the scheduler. Both editions and the API must share the Worker origin. Serve the whole project through Wrangler, exposing only public/ as assets.
2. Use Node 24 or newer for the local SQLite test, Python 3.10 or newer and a current Wrangler CLI. Before deployment run the following checks from this folder.

       python3 verify.py
       node test-interactions.cjs
       node test-interactions.cjs --world
       node test-planner.cjs
       node test-calendar.mjs
       node --check worker.mjs

3. Choose a unique review Worker name in wrangler.jsonc. Preserve the Diary class and binding. Use a console-generated random credential of at least 32 characters, preferably 32 random bytes encoded as hex, stored only in a password manager and as the Worker secret PUJA_OWNER_KEY. Never use an existing password. Do not put a credential in the site, source control or chat. For local development only, put a disposable test value in an ignored .dev.vars. Run npx wrangler dev. Check /manage/ in the local preview.
4. Confirm the authorised Cloudflare account and cost limits. Do not accept a paid upgrade silently. Run npx wrangler deploy for a separate review. The API is closed until configured. Run npx wrangler secret put PUJA_OWNER_KEY and use the secure prompt. Restrict the management page to the owner with Cloudflare Access as an additional protection where available. Do not protect the public calendar or the public request endpoint with that page rule.
5. Run python3 set-origin.py with the full assigned HTTPS origin (no path), rerun the checks and redeploy the same Worker. Retain the preview robots directives for both editions. Leave the existing public site alone unless the owner authorises a cutover.
6. Test on mobile and desktop. Use synthetic addresses only. Sign in, add a coaching time and an RTT pair more than 24 hours out. Verify the coaching slot in both calendars and the RTT pair only in India. Submit a test request and confirm from the dashboard. Confirm that the time disappears in both calendars after refresh. Check replies, cancellation, reopening, timezone rollover, WhatsApp drafts and the 21-day tracker. Remove test appointments and records. Do not send real messages, take payments or invent availability. Check the Worker runtime and logs for errors without logging client payloads.
7. Return the working URLs for both editions and /manage/ to the owner, never the secret. If publishing to the GitHub repository too, review any new main changes and use a separate branch. Keep .github/workflows/deploy.yml unchanged.

## Daily use for Puja

1. Open /manage/ on the protected deployment. Use your private owner access key. The console signs out after 15 minutes without a successful server action. Use a private device and sign out when done.
2. Publish each time in Delhi time. Choose appointments during the normal 10 am–7 pm window and the occasional 8 am start. The site never invents or auto-releases availability. Keep breaks free. Coaching and meditation share one calendar across both editions.
3. For RTT enter both two-hour dates. Hypnosis must start within seven days of intake. Add the two 30-minute follow-ups as private calendar blocks during the 21 days. Agree the listening start privately. Keep recordings, case history and clinical information outside the site.
4. Refresh to see new requests. Reply opens an email draft. Agree dates and terms personally. For WhatsApp requests use Block to reserve unbooked times manually. The WhatsApp reply for India can be copied from the dashboard. There is no WhatsApp inbox sync, automatic notification, payment or card collection.
5. If two people request the same time, reply to the others and dismiss those requests before confirming one. Confirming holds the entire slot or both RTT dates. Send the final confirmation separately. Cancelling leaves a block until you reopen or remove it. For rescheduling, agree a new time, secure it, notify the client and release the old slot.
6. Requests store the email, scheduling region, date choices and time zone. The service clears expired records on the next calendar operation. Review the privacy notice, provider terms, cross-border eligibility, rates and refund terms before accepting real business. The ₹35,000 programme is the India offer. International RTT stays enquiry-only. Non-India coaching and meditation prices remain estimates.
