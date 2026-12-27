# Status

Where the project stands and what is left. Claude keeps this current (see `CLAUDE.md`), so a new session can start from here. Never put secret values in this file.

Last updated: 2026-12-27

## Now

**Next up: Phase 1, real suggestions near Philadelphia.** Not started. The site still shows sample data.

Build in this order:

1. Ticketmaster provider
2. Google Places provider
3. `provider_cache`
4. Claude ranking, with reasons specific to each event (today's say only "Lines up with your group's interest in live music")

Small fixes to include:

- The sign-up form still says "Save your location". The area is fixed now, so drop it.
- Check that the model names in `.env.example` are current.

Until the keys below are set, test against made-up responses. Never show sample data as real.

## Settings in Vercel

Set each for Production and Preview, then redeploy. New values do nothing until a redeploy.

| Name                             | Status | What it is for                                                                |
| -------------------------------- | ------ | ----------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`       | Set    | Accounts. Public value.                                                       |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Set    | Accounts. Public value (the `sb_publishable_` key).                           |
| `TICKETMASTER_API_KEY`           | Needed | Events. Free, from developer.ticketmaster.com.                                |
| `GOOGLE_MAPS_API_KEY`            | Needed | Restaurants, bars, parks. Needs billing on, so set a budget alert.            |
| `ANTHROPIC_API_KEY`              | Needed | Ranking. Costs money per plan, so set a spend limit.                          |
| `SUPABASE_SERVICE_ROLE_KEY`      | Needed | The cache. Full database access: mark it Sensitive, never paste it in a chat. |
| `AI_MODEL_RANK`, `AI_MODEL_FAST` | Needed | Model names, not secret.                                                      |

## Before inviting anyone

- Set up an email sender (such as Resend) in Supabase. Until then, sign-up emails only reach people on the Supabase team, and only a few per hour.

## Working today

- Live site and previews, connected to Supabase.
- Sign-up by emailed link, tested on the live site on 2026-12-27. Open the link in the same browser you signed up in.
- Supabase matches `supabase/migrations`. The unused October design (friends, reviews, posts) is archived there in the `legacy_oct` schemas.
- Allowed sign-in addresses are in Supabase under Authentication, URL Configuration. A new domain or branch preview must be added there.

## Decisions

- Philadelphia only, 25 miles: `SERVICE_AREA` in `packages/core/src/service-area.ts`. More cities means bringing back a location question.
- Simple UI over the long scroll landing page. The old one is in git history before pull request 8.
- Google and Apple sign-in and saved items come after real suggestions work.
