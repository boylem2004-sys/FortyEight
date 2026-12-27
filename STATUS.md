# Status

Where the project stands. What is left is in `TODO.md`. Claude keeps this current (see `CLAUDE.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-27

## Now

**Phase 1, real suggestions near Philadelphia, is in progress.** The live site shows sample data until section 1 of `TODO.md` is done.

Built: one shared event list that everyone's plan is picked from. It refreshes Tuesday at noon and Friday at 8 AM Eastern (`apps/web/vercel.json`), covering today through the end of the following weekend (about two weekends).

| Kind                             | Source                                                              |
| -------------------------------- | ------------------------------------------------------------------- |
| Pro sports home games            | ESPN's public scoreboard                                            |
| Concerts                         | WXPN's calendar                                                     |
| Markets, festivals, outdoors     | Grid magazine's calendar                                            |
| Parades, festivals, bigger shows | Claude web search, shown as "Unverified". Off until its key is set. |
| Food, hikes, museums, bars       | Our own list, `packages/core/src/providers/curated.ts`              |

**What is left, in order, is in [`TODO.md`](TODO.md).** Start there.

To hide a bad event, set `hidden` to true on its row in `weekend_events`. Refreshes leave it hidden.

## Settings in Vercel

Set each for Production and Preview (`CRON_SECRET` only needs Production), then redeploy. New values do nothing until a redeploy.

| Name                             | Status  | What it is for                                                                                                    |
| -------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Set     | Accounts. Public value.                                                                                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Set     | Accounts. Public value (the `sb_publishable_` key).                                                               |
| `CRON_SECRET`                    | Needed  | Lets only Vercel start the refresh. Any random string, 16+ characters.                                            |
| `TICKETMASTER_API_KEY`           | On hold | Not used yet. Sign-up rejects Gmail and wants a company email.                                                    |
| `GOOGLE_MAPS_API_KEY`            | Later   | Opening hours. Needs billing on, so set a budget alert.                                                           |
| `ANTHROPIC_API_KEY`              | Needed  | Web search for events, later ranking. Costs money, so set a spend limit.                                          |
| `SUPABASE_SERVICE_ROLE_KEY`      | Needed  | The event list. Turns real results on. Use the new `sb_secret_` key. Mark it Sensitive, never paste it in a chat. |
| `AI_MODEL_RANK`, `AI_MODEL_FAST` | Needed  | Model names, not secret. Copy from `.env.example`.                                                                |

## Working today

- Live site and previews, connected to Supabase.
- Sign-up by emailed link, tested on the live site on 2026-12-27. Open the link in the same browser you signed up in.
- Supabase matches `supabase/migrations`. The `weekend_events` table is there but empty. The unused October design (friends, reviews, posts) is archived there in the `legacy_oct` schemas.
- Allowed sign-in addresses are in Supabase under Authentication, URL Configuration. A new domain or branch preview must be added there.

## Decisions

- One shared event list, not a search per person. Cheaper, faster, and we can check it before people see it.
- The city's calendar API blocks our requests, so it is left out.
- Philadelphia only, 25 miles: `SERVICE_AREA` in `packages/core/src/service-area.ts`. More cities means bringing back a location question.
- Simple UI over the long scroll landing page. The old one is in git history before pull request 8.
- Google and Apple sign-in and saved items come after real suggestions work.
