# Status

Where the project stands. What is left is in `TODO.md`. Claude keeps this current (see `CLAUDE.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-27

## Pick up here

Handoff from 2026-12-27.

**Just finished:** the first real pull ran on 2026-12-27, started by hand. All 7 free sources worked and saved 154 events, so `CRON_SECRET` and the save step both work. Test plans on the live site mix real concerts, games, and places. The Mummers Parade, New Year's Eve fireworks, and Tattoo Arts Festival are on it too.

**Also live, from pull request 12:** the hand-made big-event list, and concert times and prices read from WXPN's listings and from DICE and City Winery ticket pages (`feeds/ticket-page.ts`, no AI key needed). The second pull on December 27 ran it from Vercel: 38 of 97 concerts have a time and 14 a price. Tixr, Etix, TicketWeb, and AXS turn automated readers away, so leave them out.

**On the `michael` branch, not live until merged:** Grid events are sorted better, errands like volunteer shifts are skipped, and the first question has a new choice, "Museums and tours". It also brings back the 6 museums on our place list, which no choice led to. In a trial, 40 of Grid's 52 events can show, up from 15. Four more ticket sites are read too (Johnny Brenda's, Kung Fu Necktie, TicketLeap, Ensemble Arts), so 46 of 97 concerts have a time and 16 a price. After merging, wait for the deploy, then run `events-tuesday` once so saved events are re-sorted.

**Next step (Claude):** check the first scheduled run, Tuesday, December 29 at noon Eastern.

**Next step (Michael):** check the place list, `packages/core/src/providers/curated.ts`.

**Open questions for Michael:**

- Are the first users friends or strangers? It decides how much of section 3 in `TODO.md` can wait.
- Who checks the web search finds each week?
- Should the GitHub repo stay public?

**Good to know:**

- Plans are saved in the browser that made them. A plan made before the switch still shows sample data and links to example.com. Make a new plan to test.
- Claude's cloud sessions can't delete GitHub branches. Do that on GitHub.
- Nothing can cost money until `ANTHROPIC_API_KEY` is added. Set a spend limit first.

## Now

**Phase 1, real suggestions near Philadelphia, is in progress.** The live site uses real places and real events.

Built: one shared event list that everyone's plan is picked from. It refreshes Tuesday at noon and Friday at 8 AM Eastern (`apps/web/vercel.json`), covering today through the end of the following weekend (about two weekends).

| Kind                             | Source                                                              |
| -------------------------------- | ------------------------------------------------------------------- |
| Pro sports home games            | ESPN's public scoreboard                                            |
| Concerts                         | WXPN's calendar                                                     |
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
