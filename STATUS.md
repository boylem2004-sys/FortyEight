# Status

Where the project stands. What is left is in `TODO.md`. Claude keeps this current (see `CLAUDE.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-27

## Pick up here

Handoff from 2026-12-27, evening.

**Just finished:** pull requests 12 and 13 are merged, and the live site runs them. Added: a hand-made big-event list, concert times and prices read from ticket pages without an AI key, better sorting of Grid events, and a "Museums and tours" choice.

**Half done:** the saved events are from a pull at 1:33 PM Eastern, before pull request 13. Until the next pull, LumiNature and other Grid events stay hidden. The four newest ticket sites have not been read from Vercel yet.

**Next step (Michael):** run `events-tuesday` by hand in Vercel. If not, it runs by itself on Tuesday, December 29 at noon Eastern.

**Then (Claude):** check the "Event refresh" line in the Vercel logs (kept about an hour), the `weekend_events` table, and a new live plan. In a trial, 46 of 97 concerts had a time, 16 had a price, and 40 of 52 Grid events could show. The table had 38, 14, and 15 before.

**Open questions for Michael:**

- Are the first users friends or strangers? It decides how much of section 3 in `TODO.md` can wait.
- Who checks the web search finds each week? Should the GitHub repo stay public?

**Good to know:**

- After a merge, wait about 2 minutes before running a pull. One run used the old code. `/api/v1/health` shows the live commit.
- Tixr, Etix, TicketWeb, and AXS turn automated readers away, so leave them out. A price of 0 on a ticket page is ignored, because some venues put 0 for paid shows.
- Two date tests fail against `next dev` because of its "Dev Tools" button. Use a production build (`E2E_USE_BUILD=1`).
- Old plans never update. Make a new plan to test.
- Nothing can cost money until `ANTHROPIC_API_KEY` is added. Set a spend limit first.

## Now

**Phase 1, real suggestions near Philadelphia, is in progress.** The live site uses real places and real events.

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
- Sign-up by emailed link, tested on the live site on 2026-12-27. Open the link in the same browser you signed up in.
- Supabase matches `supabase/migrations`. The `weekend_events` table holds the event list. The unused October design (friends, reviews, posts) is archived there in the `legacy_oct` schemas.
- Allowed sign-in addresses are in Supabase under Authentication, URL Configuration. A new domain or branch preview must be added there.

## Decisions

- One shared event list, not a search per person. Cheaper, faster, and we can check it before people see it.
- The city's calendar API blocks our requests, so it is left out.
- Philadelphia only, 25 miles: `SERVICE_AREA` in `packages/core/src/service-area.ts`. More cities means bringing back a location question.
- Simple UI over the long scroll landing page. The old one is in git history before pull request 8.
- Google and Apple sign-in and saved items come after real suggestions work.
