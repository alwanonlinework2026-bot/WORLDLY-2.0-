# WORLDLY 2.0 Audit Report

Date: 2026-12-14

## Scope and architecture

The repository is a static, client-side site with 13 non-Git files. The active launcher is `main2.html` (the root route is configured to serve it); `play.html`, `prompt-doctor.html`, and `coach.html` implement the game and tools. `worldly.js` shares XP, levels, and daily AI energy through browser `localStorage`. There is no application server, database, authentication system, or API client. The site also includes older pages (`main.html`, `hub.html`, and `index-old.html`) and static hosting/verification files.

## Confirmed issues and repairs

1. **Coach Room failed during initialization.** Its script ended with the dangling expression `functio`, and the document had no closing script/body/html tags. The controls and chat flow were absent. Restored specialist selection, starter prompts, mood controls, locally generated coaching replies, in-memory chat history, and capped daily XP. Replies now use text nodes for user content. Added crisis and eating-disorder safety responses and retained the page's disclosure that the tool is not live AI or professional care.
2. **Broken local navigation.** Replaced links to missing `arena.html` and `index.html` routes with the existing `play` and `main2` pages in the launcher, hub, arena, and Dr. Prompt. The route scan now finds no missing local links.
3. **Dr. Prompt bypassed shared AI energy.** It did not load `worldly.js`, so its diagnostics did not consume energy. Added the shared script and energy gate, displayed current energy, and routed XP awards through the shared progression helper.
4. **Malformed browser storage could corrupt progression.** XP, streaks, energy counters, daily check counters, and mission flags were previously trusted. Added numeric/range normalization so invalid values cannot turn XP into strings or break mission completion.
5. **Stored badge text was interpreted as HTML.** Life Arena rendered local badge values with `innerHTML`. It now creates badge elements and assigns their text safely, and only retains recognized badge names.

## Checks performed

- Enumerated all repository files, including hidden paths; reviewed the static pages, scripts, hosting redirects, sitemap, ad declaration, and site verification file.
- Ran `node --check` on every inline and external JavaScript file: passed.
- Ran JavaScript runtime checks for shared XP/energy behavior and malformed values: passed.
- Ran mocked DOM flow checks for Coach Room selection, sending, XP/energy use, and text-safe user input rendering: passed.
- Ran mocked DOM flow checks for Dr. Prompt energy use, XP award, and status refresh: passed.
- Ran mocked DOM checks for Life Arena recovery from malformed state and safe badge rendering: passed.
- Parsed `sitemap.xml`: valid XML.
- Scanned local HTML links: no missing targets.
- Scanned source for common private-key, cloud-key, and secret assignments: no credentials detected. Analytics, ad publisher, and Google verification identifiers are public integration identifiers, not credentials.
- `git diff --check`: passed.

## Remaining limitations

- There is no package manifest, dependency lockfile, automated test suite, or build command in the repository. No dependency versions could be audited and no project-provided test/build commands were available.
- No browser executable or browser automation package is installed in the environment. The interactive flows were checked with Node-based DOM mocks, but deployment behavior in a real browser/Cloudflare Pages environment was not exercised.
- The repository contains older duplicate pages (`main.html`, `hub.html`, and `index-old.html`) with different content from the active launcher. Their navigation targets were repaired where broken, but their catalogs and features remain intentionally separate.
- Backend, database, authentication, and live AI integrations are not present. The tools use local storage and built-in rules/guidance; this matches the disclosures in the current pages.
