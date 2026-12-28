# To do

What is left, by phase. `STATUS.md` says how things are now, and `PRD.md` section 12 says what each phase is for. Check a box when it is done, and delete the item once nobody needs to see it. Never put secret values here.

Last updated: 2026-12-28

**Who:** (You) means Michael or Liam. (Claude) means ask Claude to do it.

## Decide first

- [ ] **Should the code be public?** (You) The GitHub repo is public now, so anyone can read it, including this list.

## Phase 1 leftovers

The phase is done. These are upkeep.

- [ ] **Check the first scheduled runs.** (Claude) Tuesday at noon and Friday at 8 AM Eastern, up to 15 minutes late.
- [ ] **Check the place list.** (You) Visitors see it now. Read `packages/core/src/providers/curated.ts`, or look through plans on the site. Claude wrote it from general knowledge, so check that each place is still open, and that its price, link, and spot are right. Add your own favorites.
- [ ] **Keep the big-event list going.** (You pick, Claude adds) `packages/core/src/feeds/big-events.ts` has 6 events through March. Details came from web search results, so click each link once. Add these when their dates are official: Lunar New Year parade (February), St. Patrick's Day Parade (March), Penn Relays (April), Broad Street Run (May).
- [ ] **Know when it breaks.** (Claude) Get an alert when a pull fails, when it saves far fewer events than usual, or when the site has errors. Today someone has to go look in Vercel.
- [ ] **Protect `main`.** (You) No rules are on, so anyone with access can push straight to the live site. Steps are in `README.md` under "One-time GitHub setup". Turn off squash and rebase merging there too.

## Phase 2: Accounts and the weekend timeline (now)

Accounts:

- [x] **Turn off "Confirm email".** (You) In Supabase under Authentication, in the Email provider settings. Without this, new people wait for an email that never reaches them.
- [x] **Update the live database.** Two columns added to `plan_items` on December 27.
- [x] **Sign up, in, and out with email and password.** Replaces the emailed link. In the header and after sharing a plan.
- [x] **Keep accounts apart.** Signing out clears the device. Tests cover two people on one browser, and going around our API to the database.
- [x] **Save plans to the account.** Open them on any device.
- [x] **Account page.** Past plans, answers, sign out, delete the account.
- [x] **Stop asking for a phone number.** Comes back with text messages in Phase 6.
- [x] **Try it on the preview.** Michael did, and it all works.
- [ ] **Run the account tests on every pull request.** (Claude) They need a local Supabase, so today they only run by hand.

Weekend timeline (rules are in `PRD.md`, Phase 2):

- [x] **Update the live database for the timeline.** Two columns added to `plan_items`.
- [ ] **Try the timeline.** (You) On your phone too. Check that the assumed hours feel right. They are in one table in `packages/core/src/timeline.ts`.
- [x] **Show everything that fits.** No more cut to 10.
- [x] **Real end times.** Kept for Grid events. They show up after the first refresh after December 28.
- [x] **Assumed times.** Marked "estimated".
- [x] **A website link on each card.**
- [x] **The timeline.** Day by day, with start and end sliders and orange overlaps. Saved with the plan.
- [x] **A "far apart" warning.** Straight-line miles. Real commute times come in Phase 7.

## Phase 3: Groups and voting

- [ ] **Groups and invites.** (Claude) Invite links open for people without an account.
- [ ] **Shared shortlist and votes.** (Claude) In, Maybe, or Out, with names.
- [ ] **A group admin for each weekend.** (Claude) Members pick, and can change it every week.
- [ ] **The group's timeline.** (Claude) That weekend's admin has the final say. Today friends only get a text list and a link to the home page.

## Phase 4: Domain, email, and more sources

- [ ] **Buy a domain with a mailbox.** (You)
- [ ] **Connect an email sender.** (You, then Claude) Once the domain is bought. Use one such as Resend, and raise Supabase's hourly email limit.
- [ ] **Confirmation emails.** (Claude, then you) Build the confirm link so it works in any browser, turn "Confirm email" back on, and have early accounts confirm theirs. Must be done before launch.
- [ ] **"Forgot password".** (Claude) Must be done before launch.
- [ ] **Email automations.** (You decide which, Claude builds)
- [ ] **Try Ticketmaster again.** (You) With the new address. It would add show times, prices, and big arena shows. Read its terms on paid products first.
- [ ] **The rest of the concert times and prices.** (You decide) 51 of 97 have no time and 81 have no price. Most of what is left sits on sites that block us, so it takes Ticketmaster or JamBase's paid feed. Try Chris' Jazz Cafe again, it returned an error on December 27.
- [ ] **Fill or drop movies, comedy, and theater.** (You decide) People can pick them, but no event source covers them, so they only get places from our own list.
- [ ] **Opening hours.** (You, then Claude) Needs a Google key with billing on and a budget alert. Needed before launch, to replace the assumed hours on the timeline. Until then, a place can be suggested on a day it is closed.

## Phase 5: Smart recommendations

- [ ] **Anthropic key.** (You) API use is billed apart from a Claude plan. Set a monthly spend limit first, then add `ANTHROPIC_API_KEY` and `AI_MODEL_RANK` in Vercel.
- [ ] **Claude scoring and reasons.** (Claude) Today every concert says the same thing.
- [ ] **Feedback that changes later picks.** (Claude) Also a "this is wrong" link on each card, since our data will have mistakes.
- [ ] **Web search for festivals and parades.** (Claude) Built, but never run for real. Check the first results and the cost.
- [ ] **Decide who checks the web search finds each week.** (You) They show as "Unverified" until someone hides the bad ones.

## Before the MVP launch

- [ ] **Privacy policy and terms.** (You, with Claude drafting) We collect names and emails, and have neither page.
- [ ] **Limit repeat requests.** (Claude) Cap how many plans one person can make in a short time. Must be on before Claude calls cost money.
- [ ] **Count what matters.** (Claude) How many people finish the questions, get a plan, share, and come back.
- [ ] **Icon and link preview.** (Claude) There is no browser tab icon, and links in a group chat show no picture. Both are drawn, in `brand/logo` and `brand/hero`, but not on the site yet.
- [ ] **Database plan.** (You) Supabase is on the free plan. Check its rules on pausing quiet projects and on backups.
- [ ] **Test on real phones.** (You) One iPhone and one Android, start to finish, including sign-in.
- [ ] **Photo.** (You pick, Claude adds) One of yours, people out in Philadelphia, for the How it works page. The hourglass panel holds the spot.
- [ ] **Add real reviews.** (You collect, Claude adds) Ask the friends who test it. Never make one up.
- [ ] **Watch 5 friends use it.** (You) Don't help them. Write down where they stop.

## After launch

- [ ] **Phase 6, iPhone app.** Text messages and social media exports.
- [ ] **Phase 7, maps.** Google and Apple Maps, with commute times between picks.
- [ ] **Phase 7, full details in the app.** Clicking a listing opens a popup with details from its website, Google Maps, and Reddit, so nobody has to leave to plan. See `PRD.md`.
- [ ] **Check the rules for that data first.** (You, with Claude's help) Google and Reddit both limit commercial use. Get a price too, before Phase 7 starts.
- [ ] **Phase 8, paid tier.** Discuss the price first. Card fees take about a third of $1 a month, see `PRD.md`. Also decide what happens when one person in a group pays, since free is per group and paid is per user.
- [ ] **Permission for the event data, before Phase 8.** The sports, WXPN, and Grid calendars are public, but nothing says we may use them in a paid product. ESPN's is undocumented and could change without notice, and MLB's own feed says non-commercial only. Ask WXPN and Grid, and move sports to a licensed source. WXPN's concert data credits JamBase, which sells a data feed. The ticket pages we read (listed in `ticket-page.ts`) allow it in robots.txt, but their terms have not been checked.
- [ ] **Vercel plan, before Phase 8.** We are on the free Hobby plan. Check its rules on commercial use.
- [ ] **Phase 9, tickets.** Ticket purchasing.
