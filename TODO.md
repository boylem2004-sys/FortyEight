# To do

What is left, by phase. `STATUS.md` says how things are now, and `PRD.md` section 12 says what each phase is for. Check a box when it is done, and delete the item once nobody needs to see it. Never put secret values here.

Last updated: 2026-12-27

**Who:** (You) means Michael or Liam. (Claude) means ask Claude to do it.

## Decide first

- [ ] **How do people outside the team sign in before Phase 4?** (You) Supabase's built-in email only reaches our Supabase team, so Phases 2 and 3 can't be tested with friends by email. Buy the domain early, or start with Google sign-in.
- [ ] **What does the free limit count?** (You) The free tier is per group and the paid tier is per user. Decide what happens when one person in a group pays.
- [ ] **Should the code be public?** (You) The GitHub repo is public now, so anyone can read it, including this list.

## Phase 1 leftovers

The phase is done. These are upkeep.

- [ ] **Check the first scheduled runs.** (Claude) Tuesday at noon and Friday at 8 AM Eastern, up to 15 minutes late.
- [ ] **Check the place list.** (You) Visitors see it now. Read `packages/core/src/providers/curated.ts`, or look through plans on the site. Claude wrote it from general knowledge, so check that each place is still open, and that its price, link, and spot are right. Add your own favorites.
- [ ] **Keep the big-event list going.** (You pick, Claude adds) `packages/core/src/feeds/big-events.ts` has 6 events through March. Details came from web search results, so click each link once. Add these when their dates are official: Lunar New Year parade (February), St. Patrick's Day Parade (March), Penn Relays (April), Broad Street Run (May).
- [ ] **Know when it breaks.** (Claude) Get an alert when a pull fails, when it saves far fewer events than usual, or when the site has errors. Today someone has to go look in Vercel.
- [ ] **Protect `main`.** (You) No rules are on, so anyone with access can push straight to the live site. Steps are in `README.md` under "One-time GitHub setup". Turn off squash and rebase merging there too.

## Phase 2: Accounts (next)

- [ ] **A way to sign up, in, and out.** (Claude) The only sign-up form appears after sharing a plan, and someone on a new phone can't sign in at all.
- [ ] **Sign-in links that open in another browser.** (Claude) The link only works in the browser that asked for it. A 6-digit code would fix it.
- [ ] **Save plans to the account.** (Claude) They live only on the device today. The `plans` and `plan_items` tables exist but are unused.
- [ ] **Keep accounts apart.** (Claude) Signing out must clear the device, because today a second person signing in on the same browser would get the first person's answers saved to their account. Add tests that one account can't read or change another's.
- [ ] **Account page.** (Claude) See and change preferences, see past plans, delete the account.
- [ ] **Stop asking for a phone number.** (Claude) Nothing uses it. Bring it back with text messages in Phase 6.

## Phase 3: Groups

- [ ] **Groups and invites.** (Claude) Invite links have to open for people without an account yet.
- [ ] **Plans that belong to a group.** (Claude) Shared plans should open for everyone in it. Today friends get a text list and a link to the home page.
- [ ] **Votes and a final pick.** (Claude) Suggest building this before chat.
- [ ] **Group chat.** (Claude) Needs report, block, and remove tools, since launch is open to strangers.

## Phase 4: Domain, email, and more sources

- [ ] **Buy a domain with a mailbox.** (You)
- [ ] **Sign-up email.** (You, then Claude) Set up a sender such as Resend with our domain.
- [ ] **Email automations.** (You decide which, Claude builds)
- [ ] **Try Ticketmaster again.** (You) With the new address. It would add show times, prices, and big arena shows. Read its terms on paid products first.
- [ ] **The rest of the concert times and prices.** (You decide) 51 of 97 have no time and 81 have no price. Most of what is left sits on sites that block us, so it takes Ticketmaster or JamBase's paid feed. Try Chris' Jazz Cafe again, it returned an error on December 27.
- [ ] **Fill or drop movies, comedy, and theater.** (You decide) People can pick them, but no event source covers them, so they only get places from our own list.
- [ ] **Opening hours.** (You, then Claude) Needs a Google key with billing on and a budget alert. Until then, a place can be suggested on a day it is closed.

## Phase 5: Smart recommendations

- [ ] **Anthropic key.** (You) API use is billed apart from a Claude plan. Set a monthly spend limit first, then add `ANTHROPIC_API_KEY` and `AI_MODEL_RANK` in Vercel.
- [ ] **Claude scoring and reasons.** (Claude) Today every concert says the same thing.
- [ ] **Feedback that changes later picks.** (Claude) Also a "this is wrong" link on each card, since our data will have mistakes.
- [ ] **Web search for festivals and parades.** (Claude) Built, but never run for real. Check the first results and the cost.
- [ ] **Decide who checks the web search finds each week.** (You) They show as "Unverified" until someone hides the bad ones.

## Before the MVP launch

- [ ] **Privacy policy and terms.** (You, with Claude drafting) We collect names, emails, and phone numbers, and have neither page.
- [ ] **Limit repeat requests.** (Claude) Cap how many plans one person can make in a short time. Must be on before Claude calls cost money.
- [ ] **Count what matters.** (Claude) How many people finish the questions, get a plan, share, and come back.
- [ ] **Icon and link preview.** (Claude) There is no browser tab icon, and links in a group chat show no picture.
- [ ] **Database plan.** (You) Supabase is on the free plan. Check its rules on pausing quiet projects and on backups.
- [ ] **Test on real phones.** (You) One iPhone and one Android, start to finish, including sign-in.
- [ ] **Watch 5 friends use it.** (You) Don't help them. Write down where they stop.

## After launch

- [ ] **Phase 6, iPhone app.** Text messages and social media exports.
- [ ] **Phase 7, paid tier.** Card fees have a fixed part, so check what is left of $1 a month, and look at yearly billing.
- [ ] **Permission for the event data, before Phase 7.** The sports, WXPN, and Grid calendars are public, but nothing says we may use them in a paid product. ESPN's is undocumented and could change without notice, and MLB's own feed says non-commercial only. Ask WXPN and Grid, and move sports to a licensed source. WXPN's concert data credits JamBase, which sells a data feed. The ticket pages we read (listed in `ticket-page.ts`) allow it in robots.txt, but their terms have not been checked.
- [ ] **Vercel plan, before Phase 7.** We are on the free Hobby plan. Check its rules on commercial use.
- [ ] **Phase 8, tickets.** Get legal advice before building raffles. Pennsylvania limits who can run them.
