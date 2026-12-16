# Transform with Puja · GitHub Pages review

Use the existing DhairyaRastogi/DhairyaRastogi.github.io repository. The workflow publishes public/ from main. Preserve .github/workflows/deploy.yml, the review noindex instructions and the current domain. Anyone with the link can read a review build.

## Before pushing a review

Run `python3 verify.py`, `node --check public/site.js`, `node test-interactions.cjs` and `git diff --check`. The Python check includes the noindex review rule. The Node suite runs with a simulated DOM. Neither requires packages.

Serve public/ at the root on a test machine. Check the following on a phone and a desktop, then repeat on the published URL using a separate network.

- Check widths of 320, 390, 768 and 1440 px for overflow, contrast and portrait crops. Test keyboard navigation, the mobile menu, modal focus, Escape and the skip link.
- Check both homepage actions. Play the talk with captions and close it. Complete the finder with a private, practical, free choice and then a group choice. Try Back and Start again.
- Check /sessions/ filters and /book/?session=coaching. Verify all three calendar destinations and the time zone displayed by the external provider without entering client data. The RTT entry shows only 45 minutes. Confirm full scheduling directly.
- On /book/#private check the draft using an email app. Never submit a real booking, payment or email during QA.
- On /online/ check a winter and summer date. On /practice/pause/ play, scrub and download the MP3. On /practice/week/ inspect the exported seven-event recurrence. On /practice/listening/ try opt-in, refresh and clear. Check a deep link refresh and an invalid path.
- Verify the latest deployment succeeded in GitHub Actions and that /approach/, /practice/, /media/talk.vtt and /sitemap.xml return the new files.

## Owner decisions before the public launch

- Obtain Puja’s sign-off on the copy in her voice, AI-assisted hero, event and group images, footage, certificate details and reuse of published client excerpts. Names are withheld. Exact excerpts may still be searchable. Replace the excerpts if consent cannot be established. Never present illustrative examples as client outcomes.
- Confirm the coaching and programme fees, Sister Code total, group dates, body image timetable and terms, actual RTT follow-up schedule and refund terms. Check how email, notes, recordings and deletion requests are handled. Confirm which locations may be served. Enquiries about talks, calls and updates require a person to reply.
- Choose the production domain and ensure the old booking calendar remains reachable. Map genuine old URLs with permanent redirects only on the appropriate host. With explicit launch approval, set the production origin using set-origin.py, enable indexing on the production pages and headers, retain noindex for 404, advertise the sitemap in robots.txt, adapt the preview-only test, then verify the live domain, indexing and search dashboards. Avoid indexing two copies.
- Validate performance on phones, search snippets and the appointment journey on the final origin. No rankings or referrals are guaranteed.

## Measuring a sustainable practice

The browser dispatches a local puja-action event with only a fixed name. Events are finder_start, finder_complete, email_draft, phone_link and calendar_open. Nothing is transmitted or counted by default. If approved, connect aggregate counts only. Never send the URL, individual guide choice, finder answers, message, contact details or checklist. Keep sensitive pages free of session replay.

Weekly, record aggregate counts of first enquiries, qualified enquiries, confirmed sessions, attended sessions, distinct clients, hours and requested follow-ups separately. A draft or click is not a booking. Compare weekly attended clients to the 20-client goal. Compute conversion by enquiry cohort and reserve time for admin, follow-ups and the roughly three-hour RTT appointment. For example, 14 coaching clients, four meditation clients and two RTT clients would use 22 direct hours if each attends once. Set the RTT limit with Puja. This is a planning example only.

Check the finder completion rate once aggregate counts are available. If it is low, try a shorter path. If completions are high but enquiries are low, verify that relevant formats, schedules and full programme fees are clear. If enquiries rise but attendance stalls, inspect scheduling, response time and availability before expanding promotion.
