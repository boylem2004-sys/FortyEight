# Status

Where the project stands and what is left. Claude keeps this current (see `CLAUDE.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-27

## Now

**Phase 1, real suggestions near Philadelphia, is in progress.** The live site shows sample data until the switch-on steps below are done.

Built: one shared event list that everyone's plan is picked from. It refreshes Tuesday at noon and Friday at 8 AM Eastern (`apps/web/vercel.json`), covering today through the end of the following weekend (about two weekends).

| Kind                             | Source                                                              |
| -------------------------------- | ------------------------------------------------------------------- |
| Pro sports home games            | ESPN's public scoreboard                                            |
| Concerts                         | WXPN's calendar                                                     |
| Markets, festivals, outdoors     | Grid magazine's calendar                                            |
| Parades, festivals, bigger shows | Claude web search, shown as "Unverified". Off until its key is set. |
| Food, hikes, museums, bars       | Our own list, `packages/core/src/providers/curated.ts`              |

To switch it on, in this order:

1. Apply `supabase/migrations/20261227000000_weekend_events.sql` to Supabase.
2. Set the keys below, merge to `main`, and redeploy. Schedules only run on the live site.
3. Run it once from Vercel's schedules page, so the list isn't empty until Tuesday.

Next up:

1. Michael and Liam check the starter place list. Claude wrote it from general knowledge.
2. Claude ranking, with reasons specific to each event (today's say only "Lines up with your group's interest in live music").
3. Live opening hours from Google Places.

To hide a bad event, set `hidden` to true on its row in `weekend_events`. Refreshes leave it hidden.

## Settings in Vercel

Set each for Production and Preview, then redeploy. New values do nothing until a redeploy.

| Name                             | Status  | What it is for                                                                                            |
| -------------------------------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Set     | Accounts. Public value.                                                                                   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Set     | Accounts. Public value (the `sb_publishable_` key).                                                       |
| `CRON_SECRET`                    | Needed  | Lets only Vercel start the refresh. Any random string, 16+ characters.                                    |
| `TICKETMASTER_API_KEY`           | On hold | Not used yet. Sign-up rejects Gmail and wants a company email.                                            |
| `GOOGLE_MAPS_API_KEY`            | Later   | Opening hours. Needs billing on, so set a budget alert.                                                   |
| `ANTHROPIC_API_KEY`              | Needed  | Web search for events, later ranking. Costs money, so set a spend limit.                                  |
| `SUPABASE_SERVICE_ROLE_KEY`      | Needed  | The event list. Turns real results on. Full database access: mark it Sensitive, never paste it in a chat. |
| `AI_MODEL_RANK`, `AI_MODEL_FAST` | Needed  | Model names, not secret. Copy from `.env.example`.                                                        |

## Before inviting anyone

- Set up an email sender (such as Resend) in Supabase. Until then, sign-up emails only reach people on the Supabase team, and only a few per hour.

## Working today

- Live site and previews, connected to Supabase.
- Sign-up by emailed link, tested on the live site on 2026-12-27. Open the link in the same browser you signed up in.
- Supabase matches `supabase/migrations`, except the new `weekend_events` one. The unused October design (friends, reviews, posts) is archived there in the `legacy_oct` schemas.
- Allowed sign-in addresses are in Supabase under Authentication, URL Configuration. A new domain or branch preview must be added there.

## Before charging money

- The sports, WXPN, and Grid feeds are public but come with no promise we may use them in a paid product. ESPN's is undocumented and could change. MLB's own feed says non-commercial only. Ask WXPN and Grid, and move sports to a licensed source.
- WXPN's concert data credits JamBase, which sells a data feed. That is the likely upgrade.

## Decisions

- One shared event list, not a search per person. Cheaper, faster, and we can check it before people see it.
- The city's calendar API blocks our requests, so it is left out.
- Philadelphia only, 25 miles: `SERVICE_AREA` in `packages/core/src/service-area.ts`. More cities means bringing back a location question.
- Simple UI over the long scroll landing page. The old one is in git history before pull request 8.
- Google and Apple sign-in and saved items come after real suggestions work.
