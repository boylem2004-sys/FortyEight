# Status

Where the project stands. What is left is in `TODO.md`. Claude keeps this current (see `CLAUDE.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-28

## Pick up here

**Just finished:** the weekend timeline, the second half of Phase 2, on the `michael` branch and not merged. Plans now show everything that fits instead of 10 picks. People add options to a timeline and set the times with sliders. Tested against a local Supabase. Accounts are on the same branch, and Michael tried them on the preview.

**Next steps:**

1. (Michael, then Claude) Say go on the timeline's database update (`20261228000000_plan_item_timeline.sql`). The live database does not have it yet, so signed-in plans on the preview stay on the device until it runs.
2. (Michael) Try the timeline on the branch preview.
3. (Claude) Open the pull request for Phase 2 when Michael asks, then start Phase 3, groups and voting.

**Also (Claude):** check the first event refresh that starts by itself, Tuesday, December 29 at noon Eastern. The "Event refresh" line stays in the Vercel logs for about an hour. The one Michael ran by hand on December 27 was fine (150 events).

**Known data gaps:**

- 51 of 97 concerts have no start time, and 81 have no price. Concerts and sports have no end times, so the timeline assumes them. Grid events do, and we keep them from the first refresh after this branch is merged.
- Movies, comedy, and theater have no event source. Those picks are only places from our own list.
- Three concerts have no map spot (two at The Grape, one at Midtown Social), so the distance limit can't check them.
- WXPN lists the January 9 show at The Grape at 8 AM, probably a typo for 8 PM.

**Open questions for Michael:**

- Who checks the web search finds each week? Should the GitHub repo stay public?

**Good to know:**

- After a merge, wait about 2 minutes before running a pull. One run used the old code. `/api/v1/health` shows the live commit.
- Tixr, Etix, TicketWeb, and AXS turn automated readers away, so leave them out. A price of 0 on a ticket page is ignored, because some venues put 0 for paid shows.
- Two date tests fail against `next dev` because of its "Dev Tools" button. Use a production build (`E2E_USE_BUILD=1`).
- Old plans never update. Make a new plan to test. Signed out, a plan stays on the device. Signed in, it is saved to the account.
- Previews and the live site share one Supabase, so accounts made on a preview are real.
- A forgotten password can only be fixed by hand in Supabase until Phase 4.
- Nothing can cost money until `ANTHROPIC_API_KEY` is added. Set a spend limit first.

## Now

**Phases 0 and 1 are done. Phase 2 (accounts and the weekend timeline) is built and waiting to be tried and merged.** The live site uses real places and real events near Philadelphia.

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
- On the live site until this branch is merged: the old sign-up by emailed link.
- Supabase matches `supabase/migrations`, except the timeline update above. The `weekend_events` table holds the event list. The unused October design (friends, reviews, posts) is archived there in the `legacy_oct` schemas.
- Allowed sign-in addresses are in Supabase under Authentication, URL Configuration. A new domain or branch preview must be added there.

## Decisions

- Show every option that fits, best first. The timeline starts empty, and only the person adds to it.
- Assumed hours and lengths live in one table in `packages/core/src/timeline.ts`, until Phase 4 brings real hours.
- One shared event list, not a search per person. Cheaper, faster, and we can check it before people see it.
- The city's calendar API blocks our requests, so it is left out.
- Philadelphia only, 25 miles: `SERVICE_AREA` in `packages/core/src/service-area.ts`. More cities means bringing back a location question.
- Simple UI over the long scroll landing page. The old one is in git history before pull request 8.
- The MVP is Phases 0 to 5, open to friends and strangers. The iPhone app, maps, paid tier, and tickets come after (Phases 6 to 9).
- Email and password accounts, with no Google sign-in for now. Confirmation emails and "forgot password" wait for the domain in Phase 4.
- No group chat and no raffles.
- The goal is monthly recurring revenue: a small free tier, then about $1 per user per month.
