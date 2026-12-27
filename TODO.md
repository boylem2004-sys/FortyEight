# To do

What is left, in order. `STATUS.md` says how things are now. This file says what to do next. Check a box when it is done, and delete the item once nobody needs to see it. Never put secret values here.

Last updated: 2026-12-27

**Who:** (You) means Michael or Liam. (Claude) means ask Claude to do it.

## 1. Turn on real events

Do these top to bottom. Pull request 10 holds all the code.

- [ ] **Make `CRON_SECRET`.** (You) In a password manager, generate 40 letters and numbers, no symbols. Save it there.
- [ ] **Copy the Supabase secret key.** (You) Supabase, Settings, API Keys, "Publishable and secret API keys" tab. Copy the one starting with `sb_secret_`. Skip the older `service_role` key that starts with `eyJ`, because Supabase is phasing it out in early 2027.
- [ ] **Add both in Vercel.** (You) Project `forty-eight`, Settings, Environment Variables. Mark both Sensitive.
  - `CRON_SECRET`: Production only.
  - `SUPABASE_SERVICE_ROLE_KEY`: Production and Preview. Paste the `sb_secret_` key here, even though the name is the old one.
- [ ] **Redeploy the pull request 10 preview.** (You) Vercel, Deployments, the latest one for its branch, "..." menu, Redeploy. It should then show real places and no "sample" label. There are no events yet.
- [ ] **Check the place list.** (You) Read `packages/core/src/providers/curated.ts`, or look through plans on the preview. Claude wrote it from general knowledge, so check that each place is still open, and that its price, link, and spot are right. Add your own favorites.
- [ ] **Merge pull request 10.** (You) Choose "Create a merge commit".
- [ ] **Run the pull once by hand.** (You) In the Vercel project, find the schedules page and run `events-tuesday`.
- [ ] **Check the first run.** (Claude) Events saved, none in the wrong town, and a real plan looks right.
- [ ] **Check the first scheduled runs.** (Claude) Tuesday at noon and Friday at 8 AM Eastern, up to 15 minutes late.

## 2. Make the suggestions good

- [ ] **Turn on the web search for festivals and parades.** (You) Make an Anthropic key, set a monthly spend limit first, then add `ANTHROPIC_API_KEY` and `AI_MODEL_RANK` in Vercel. It has never been run for real, so have Claude check the first results and the cost.
- [ ] **Decide who checks the web search finds each week.** (You) They show as "Unverified" until someone hides the bad ones.
- [ ] **Better reasons on each pick.** (Claude) Today every concert says the same thing. Claude ranking would say why this one fits this group.
- [ ] **Opening hours.** (You, then Claude) Needs a Google key with billing on and a budget alert. Until then, cards say to check hours, and a place can be suggested on a day it is closed.
- [ ] **Buy a domain with a mailbox.** (You) Unblocks sign-up email below, and probably Ticketmaster, which refused Gmail.
- [ ] **Try Ticketmaster again.** (You) With the new address. It would add show times, prices, and big arena shows. Read its terms on paid products first.

## 3. Before the first users

### Must fix

- [ ] **Sign-up email.** (You, then Claude) Supabase's built-in email only reaches people on our Supabase team, and only a few per hour. Set up a sender such as Resend with our domain.
- [ ] **A way to sign in and out.** (Claude) The only sign-up form appears after sharing a plan. Someone who closes it can't get back to it, and someone on a new phone can't sign in at all.
- [ ] **Sign-in links that open in another browser.** (Claude) The link only works in the browser that asked for it. Email apps often open their own, so people will get stuck. A 6-digit code would fix it.
- [ ] **Shared plans should open.** (Claude) A plan is saved only on the device that made it. Friends get a text list and a link to the home page. If sharing fails, the app says to copy the page link, which won't work for anyone else. Either save plans so links open, or change that message.
- [ ] **Privacy policy and terms.** (You, with Claude drafting) We collect names, emails, and phone numbers, and have neither page.
- [ ] **Stop asking for a phone number.** (Claude) Nothing uses it. Bring it back when something does.
- [ ] **A way to delete an account.** (Claude) There is none.
- [ ] **Limit repeat requests.** (Claude) Cap how many plans one person can make in a short time.
- [ ] **Know when it breaks.** (Claude) Get an alert when a pull fails, when it saves far fewer events than usual, or when the site has errors. Today someone has to go look in Vercel.
- [ ] **Protect `main`.** (You) No rules are on, so anyone with access can push straight to the live site. Steps are in `README.md` under "One-time GitHub setup". Turn off squash and rebase merging there too.

### Should fix

- [ ] **Count what matters.** (Claude) How many people finish the questions, get a plan, and click or share. Without it we can't tell if the first users liked it.
- [ ] **A feedback button.** (Claude) Also a "this is wrong" link on each card, since our data will have mistakes.
- [ ] **Icon and link preview.** (Claude) There is no browser tab icon, and links in a group chat show no picture.
- [ ] **Database plan.** (You) Supabase is on the free plan. Check its rules on pausing quiet projects and on backups before real accounts depend on it.
- [ ] **Test on real phones.** (You) One iPhone and one Android, start to finish, including the email link.
- [ ] **Watch 5 friends use it.** (You) Don't help them. Write down where they stop.

### Decide first

- [ ] **Who are the first users?** Friends only, or strangers? Friends can live with rough edges. Strangers need the whole "Must fix" list.
- [ ] **Should the code be public?** The GitHub repo is public now, so anyone can read it, including this list.

## 4. Before charging money

Not needed for free first users.

- [ ] **Permission for the event data.** The sports, WXPN, and Grid calendars are public, but nothing says we may use them in a paid product. ESPN's is undocumented and could change without notice, and MLB's own feed says non-commercial only. Ask WXPN and Grid, and move sports to a licensed source. WXPN's concert data credits JamBase, which sells a data feed.
- [ ] **Vercel plan.** We are on the free Hobby plan. Check its rules on commercial use.
- [ ] **Payments.** Phase 2 in `PRD.md`.
