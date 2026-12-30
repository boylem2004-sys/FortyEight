# Status

Where the project stands. What is left is in `TODO.md`. Claude and ChatGPT keep this current (see `AGENTS.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-30

## Pick up here

**Just finished:** Phase 2, accounts and the weekend timeline, merged to `main` on December 28. Plans show everything that fits instead of 10 picks. People add options to a timeline and set the times with sliders. The live database has both updates it needs. The new light glass design and full-width layout went live the same day.

**Also merged to `main` on December 28 (pull request 19):** the home page is now the planner. The questions sit in a panel at the top that opens and closes on the page, over the options and the timeline. New people see it open. Saving hides it. "Change answers" opens it again. The home page shows your latest plan that isn't over yet, and `/?plan=<id>` opens a certain one. `/plan`, `/onboarding`, and `/results` links redirect. The site is down to three pages: home, `/how-it-works`, and `/account`. The header has Plan, How it works, and Account tabs with dropdowns.

**Next steps:**

1. (Michael) Check the new home page on the live site. Ask Liam if the footer may show his name.
2. (Michael) Try the timeline on the live site, signed in, on a phone and a computer. Do the assumed hours feel right? Is the full list too much scrolling?
3. (Claude) Start Phase 3, groups and voting, once Michael says so. He wants the timeline and look right first.

**Also (Claude):** check the first event refresh that starts by itself, Tuesday, December 29 at noon Eastern. The "Event refresh" line stays in the Vercel logs for about an hour. The one Michael ran by hand on December 27 was fine (150 events).

**On the `liam` branch, not merged yet (pull request 23):** Liam's redesign. `/` shows your plan if you have one that isn't over, and a photo page if you don't. `/?planner=1` opens the questions. New Discover page (`/?discover=1`) to swipe on activities, alone or with friends. The header has plain links instead of dropdowns. The browser tests were updated to match, and the "Pick at least one" message shows on phones again.

**Discover With Friends:** its table, `discovery_rounds`, was added to the live database on December 30. Try a round on two phones.

**Next (Michael):** turn on protection for `main` by uploading `.github/rulesets/protect-main.json`. Steps are in `README.md` under "One-time GitHub setup".

**To clean up later:** `/plan` and `/onboarding` links land on the photo page for people without a plan, not on the questions. Discover has no browser tests, and its API skips the shared schema and `jsonOk` rules in `AGENTS.md`.

**Shared rules for both AI tools (December 30):** Michael uses Claude and Liam uses ChatGPT, and both follow `AGENTS.md`. Git hooks format each commit and check each push, and `pnpm check` runs everything GitHub does. Next (Liam): pull, then run `pnpm install` once to turn the hooks on.

**Known data gaps:**

- 51 of 97 concerts have no start time, and 81 have no price. Concerts and sports have no end times, so the timeline assumes them. Grid events do, and we keep them from the first refresh after December 28.
- Movies, comedy, and theater have no event source. Those picks are only places from our own list.
- Three concerts have no map spot (two at The Grape, one at Midtown Social), so the distance limit can't check them.
- WXPN lists the January 9 show at The Grape at 8 AM, probably a typo for 8 PM.

**Open questions for Michael:**

- Who checks the web search finds each week? Should the GitHub repo stay public?

**Good to know:**

- The `illustrate` skill (logos, icons, social cards) is in `.claude/skills/illustrate`, copied from `code-katz/claude-illustrate-skill` at commit `7189cde` (MIT). It does not update by itself. Generated pictures need an image tool, and none is connected.
- After a merge, wait about 2 minutes before running a pull. One run used the old code. `/api/v1/health` shows the live commit.
- Tixr, Etix, TicketWeb, and AXS turn automated readers away, so leave them out. A price of 0 on a ticket page is ignored, because some venues put 0 for paid shows.
- The account browser tests all pass against a local Supabase (`pnpm db:start`) as of December 28. CI skips them.
- Two date tests fail against `next dev` because of its "Dev Tools" button. Use a production build (`E2E_USE_BUILD=1`).
- Old plans never update. Make a new plan to test. A plan stays on the device until someone presses "Save plan to my account" on the timeline.
- Previews and the live site share one Supabase, so accounts made on a preview are real.
- A forgotten password can only be fixed by hand in Supabase until Phase 4.
- Nothing can cost money until `ANTHROPIC_API_KEY` is added. Set a spend limit first.

## Now

**Phases 0 and 1 are done. Phase 2 (accounts and the weekend timeline) is built and live. Phase 3 (groups and voting) is next.** The live site uses real places and real events near Philadelphia.

Built: one shared event list that everyone's plan is picked from. It refreshes Tuesday at noon and Friday at 8 AM Eastern (`apps/web/vercel.json`), covering today through the end of the following weekend (about two weekends).

| Kind                             | Source                                                              |
| -------------------------------- | ------------------------------------------------------------------- |
| Pro sports home games            | ESPN's public scoreboard                                            |
| Concerts                         | WXPN's calendar, plus times and prices from some ticket pages       |
| Markets, festivals, outdoors     | Grid magazine's calendar                                            |
| Parades, festivals, bigger shows | Claude web search, shown as "Unverified". Off until its key is set. |
| Big yearly events                | Our own list, `packages/core/src/feeds/big-events.ts`               |
| Food, hikes, museums, bars       | Our own list, `packages/core/src/providers/curated.ts`              |

**What is left, in order, is in [`TODO.md`](TODO.md).** Start there.

To hide a bad event, set `hidden` to true on its row in `weekend_events`. Refreshes leave it hidden.

## Settings in Vercel

Set each for Production and Preview (`CRON_SECRET` only needs Production), then redeploy. New values do nothing until a redeploy.

| Name                             | Status           | What it is for                                                                                                    |
| -------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Set              | Accounts. Public value.                                                                                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Set              | Accounts. Public value (the `sb_publishable_` key).                                                               |
| `CRON_SECRET`                    | Set (Production) | Lets only Vercel start the refresh. Any random string, 16+ characters.                                            |
| `TICKETMASTER_API_KEY`           | On hold          | Not used yet. Sign-up rejects Gmail and wants a company email.                                                    |
| `GOOGLE_MAPS_API_KEY`            | Later            | Opening hours. Needs billing on, so set a budget alert.                                                           |
| `ANTHROPIC_API_KEY`              | Needed           | Web search for events, later ranking. Costs money, so set a spend limit.                                          |
| `SUPABASE_SERVICE_ROLE_KEY`      | Set              | The event list. Turns real results on. Use the new `sb_secret_` key. Mark it Sensitive, never paste it in a chat. |
| `AI_MODEL_RANK`, `AI_MODEL_FAST` | Needed           | Model names, not secret. Copy from `.env.example`.                                                                |

## Working today

- Live site and previews, connected to Supabase.
- Supabase matches `supabase/migrations`. The `weekend_events` table holds the event list. The unused October design (friends, reviews, posts) is archived there in the `legacy_oct` schemas.
- Allowed sign-in addresses are in Supabase under Authentication, URL Configuration. A new domain or branch preview must be added there.

## Decisions

- The logo says "48". The official name is FortyEight, used in titles, text, and for screen readers.
- Plans are only saved to an account by hand. Changing answers or the timeline is temporary until then. Saving again updates the same plan. New dates make a new one, and an unsaved plan for the old dates is dropped.
- Show every option that fits, best first. The timeline starts empty, and only the person adds to it.
- Assumed hours and lengths live in one table in `packages/core/src/timeline.ts`, until Phase 4 brings real hours.
- One shared event list, not a search per person. Cheaper, faster, and we can check it before people see it.
- The city's calendar API blocks our requests, so it is left out.
- Philadelphia only, 25 miles: `SERVICE_AREA` in `packages/core/src/service-area.ts`. More cities means bringing back a location question.
- Colors and fonts, for now: a light theme in mint, greens, and sage with black accents, on clear glass panels. Black is the main button, green is anything chosen, orange is an overlap. League Spartan for titles, Dosis for the rest. Colors are in `packages/config/tailwind/theme.css`, glass and hover effects in `apps/web/app/globals.css`.
- The home page is your plan if you have one, and the photo page if you don't. As few pages as possible. The questions open and close on it.
- No reviews or user numbers on the site until they are real.
- No landing page. Older ones are in git history (the long scroll one before pull request 8, the short one in pull request 18).
- The MVP is Phases 0 to 5, open to friends and strangers. The iPhone app, maps, paid tier, and tickets come after (Phases 6 to 9).
- Email and password accounts, with no Google sign-in for now. Confirmation emails and "forgot password" wait for the domain in Phase 4.
- No group chat and no raffles.
- The goal is monthly recurring revenue: a small free tier, then about $1 per user per month.
