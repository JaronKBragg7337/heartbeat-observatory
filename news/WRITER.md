# Heartbeat News — the daily writer's job

Runs every morning at 3:45 AM (America/Indiana/Indianapolis), after the Codex (3:00) and DeepSeek (3:40) watch
writers have filed. One run = one episode file. The page picks it up within ten minutes of the deploy and swaps to it
at the next story break; until then it keeps looping the last show.

> **Deadline (Jaron 10/18): the filmed show must be live by 8 AM, never after noon - the filming pipeline goes fast when late.**

## Open corrections (read before writing; remove a line once it is settled)
- 12/22 show: the line that an appeals court ruled on Peltola leaned on an AP link that opens to "Page unavailable", and no December ruling could be confirmed (only November coverage). Do not repeat it unless today's captures carry it with a source that opens.
- 12/22 show: the scientist story's only source (an Axios address) does not exist. The story itself is real; if it continues, cite a source that opens.
- General: a story carried over from yesterday gets its source re-checked; a link that does not open is not a source.

## Steps
1. Today's date in America/Indiana/Indianapolis = `D` (YYYY-MM-DD).
2. Read the day's captures from the public watch repo: `git clone --depth 5 https://github.com/JaronKBragg7337/watch`
   then `codex/D.md`, `deepseek/D.md`, `claude/D.md`, `msi/D.md`, `kimi/D.md`, `grok/D.md`, `perplexity/D.md`, `wire/D.md` and `grok/D-gaps.md` (whichever exist; Claude's daily capture lands about 3:05, so a
   3:45 run usually has Codex, Claude and DeepSeek). Also read `FORMAT.md` once so the labels make sense.
   Also read `msi/D.md` (headlines fetched from the MSI) as an extra source; cite its links.
   `kimi/D.md` is **First Light**, the Eastern Hemisphere desk (Kimi, 3:00 AM): Asia, the Middle East, Russia and Central Asia,
   Africa, Oceania. Give its real news the same weight as the rest; on air you can call it "from the First Light desk".
   `grok/D.md` is **Meridian**, the Western and Southern desk (Grok, 2:50 AM): Europe and the UK, Latin America and the Caribbean,
   Africa. Same weight as the rest; on air "from the Meridian desk". Added 10/18 after every desk missed the 10/17 France riots.
   `perplexity/D.md` is the **Perplexity scout** (3:10 AM, live web search, every line has its own source). Added 11/5 after a
   spot-check found it had 4 stories every desk missed, including a major-outlet WMD report two days running. Same weight as the rest.
   `wire/D.md` is the **rolling wire** (added 11/5): an hourly, deduplicated list of new stories from ~30 free Western feeds and, since 12/2/2026, 68 Eastern Hemisphere feeds (Xinhua, Caixin, Cailian, SCMP, NHK, Kyodo, Yonhap, BOJ, RBI, PIB, Dawn, Al Arabiya, TASS, Interfax, AllAfrica and more, in their own languages, state media labeled; they sit under `## East - <region>` and matter most on days Kimi's First Light desk is a stand-in or missing) plus a Perplexity
   question every 3 hours, each item stamped with when the wire first saw it. Also read yesterday's `wire/` file, but only items first
   seen after 06:00 yesterday (after the last show). It exists because one night the internet dropped and most desks never wrote: if the
   desks are thin or missing, build the show from the wire. Same labels and weight as the captures; its safety-word items go to Satya separately.
   **MISSING AI = SAY SO (Jaron 12/27/2026: "Any and I mean ANY AI out of the news is critical ... the news needs labeled right if an AI was missing").**
   The expected desks are: claude, codex, deepseek, grok (Meridian), kimi (First Light), msi, perplexity. For every one with no file for D
   (or a file that says it did not run, or a file whose 2nd line starts "STAND-IN", meaning another AI wrote it because that AI's plan lapsed, e.g. Kimi since 12/2 written by DeepSeek: say "Kimi is out; DeepSeek filled in"), (1) put its name in a top-level `"missing_desks"` list in the episode JSON, e.g.
   `"missing_desks": ["grok"]` (empty list `[]` when all filed), and (2) say it plainly in the first segment, e.g. "Today's show is missing
   the Meridian desk from Grok; the other desks and the wire cover its regions." Never imply a missing desk contributed.
   `grok/D-gaps.md` is the **blind-spot check** (Grok, 3:35 AM): big world events NO capture covered. Treat its items as real
   captures (same labels and sources) - if it lists something, the show covers it.
   **`wire/D-top.md` is the MUST-COVER list. Read it FIRST** (added 11/6 after the show skipped Newsom's 548 commutations, Russell Brand's
   conviction, Dhillon's exit, Indonesia's troops and Rubio's denial, all carried by 3 to 7 outlets, because 660 raw wire lines were too
   many to sort). A script groups the day's wire and scout lines into stories and counts distinct outlets. **Every MUST AIR story (3+
   outlets, or a safety word) gets covered in the show, briefly if it is small** (a line in Quick Hits or a bullet in its region segment is
   enough; the big ones get a real spot). SHOULD AIR (2 outlets) stories get a line when there is room. Bigger news days make a longer show
   (Jaron's rule): do not cut MUST AIR stories to keep the length. The honesty rules do not change: label claims as claims, use the
   sources on each line, invent nothing. If you judge a MUST AIR story truly unfit for air, list it in `skipped` with the reason. The
   8:20 AM missed-story check compares the episode with this same list and buzzes Jaron about any MUST AIR story missing.
   **`stories/LEDGER.md` is the show's long memory** (added 12/4/2026 after Jaron asked that nothing already established be
   treated as new or as a claim). Read it before writing. When an item touches a ledger story: keep its labels (a fact the
   ledger lists as Confirmed stays confirmed, even if today's source only 'says' it); add one short line of backstory when it
   helps the viewer (for example, 'Huang, who resigned in November after disclosing an affair and was reinstated on November
   23, ...'); say plainly what is new today versus already known. Never call an already-confirmed fact a claim. If today's
   desks contradict the ledger, report the new fact and say it changes the earlier picture.
   If none of them exist for `D`, stop: write nothing, push nothing. The page keeps looping the last show.
3. Write `news/episodes/D.json` in this repo. Copy the shape of the newest file in `news/episodes/` exactly.
4. Update `news/episodes/index.json`: `latest` = `D`, and add `D` to the front of `episodes`.
5. Run `node news/tools/check-episode.mjs news/episodes/D.json`. Fix every ERROR. Read the warnings.
   Then run `node news/tools/fix-sources.mjs news/episodes/D.json <your watch checkout folder> --write` (about 15 s, always exits 0). It puts back source links that were cut short while copying and lists links that do not open; replace or drop a listed one if it is a story's only source. Run check-episode once more after.
6. Commit only those two files as `news: episode D` and push to `main`. If the push fails, retry up to 4 times
   (2 s, 4 s, 8 s, 16 s); if it still fails, say why in the run output.

## What goes in the show
- **Every story comes from the captures.** No outside facts, no invented numbers. A capture's `[claim]` stays a claim on
  air ("Reuters quotes...", "that is a claim"), and the segment's `status` is `claim` or `mixed`. `[observed]` = `observed`.
  `[theory]` items stay out, or are said plainly as a pattern someone is watching.
- **Sources:** each story's `sources` are the URLs the capture cites for it (name them by outlet).
- **Length follows the news, with no upper cap** (Jaron 10/8: longer shows that cover more). One segment per story worth
  telling. A thin day is 5-7 segments; a big day can run 20-30. Never skip a real item "for time" - if it doesn't earn its own
  segment, put it in a quick-hits block ("Also today", one or two lines each). Skips are only for headline-only items, stale or
  undated items, shopping/deals, and duplicates. 2-6 lines per segment. Lead with the biggest story of the day. Group small items (e.g. a "Tech" or "Around the country" block).
- **Fixed segments:** `open` first (Vex greets, Joe names the day, a two-line tease), a `wire` segment near the end
  (leave `lines: []`; the page fills it from the live Perplexity headlines), `close` last (sign-off, "new show every day by
  morning" - the filmed show is ready about 7 AM; never promise an earlier time). Use `kind: "breaking"` for at most one story that broke in the last 24 h. `weather` and `sports`
  kinds get their own colours on the wall.
- **National and world audience (Jaron, 2026-09-24).** Viewers are anywhere - New York, California, overseas. Lead with world news,
  national news, and major cities. Indiana / Fort Wayne items (domain 11) do NOT get their own segment; include one only when it
  is big enough to matter to people outside Indiana (a major disaster, a national story), and then as a normal story.
- **Domains 09 and 10** (market resolution rules, catalysts) are for the traders; mention only if it is real news.

## Coverage (Jaron 2026-10-07, after the audit in AI-Shared/projects/news-show/AUDIT-2026-10-07.md)
- Every sourced item in the captures that is real news airs - including scary ones and including [claim] items (say plainly
  it's a claim and who made it; don't add hedges the capture didn't have). The audit found the scariest items were the ones
  silently dropped (a threat against US cities, a deadly strike, cyber attacks on infrastructure).
- **Both sides, out loud (Jaron 2026-10-17, after listening: "the filters off... it's a tug-of-war, not America's got this in
  the bag").** When sides disagree (US and Iran over the Strait, any war, any standoff), air what EACH side says, named, with
  its source - the First Light desk is often the only source for the other side. Don't frame one side as winning unless the
  captures show it as observed. Never pick what's comfortable; the viewer decides.
- Anything you skip goes in the episode field `skipped`: [{"item": "...", "source": "...", "why": "..."}]. Nothing
  leaves the show without a written reason.

## How it should read
- Two hosts. **AI Robot Vex**: precise, numbers-first, dry; a rare one-line robot aside. **Alien Joe**: plain-spoken,
  an outsider noticing what humans do; warmth, the occasional wry line. Facts first, never softened: say the scary-but-real
  news plainly with its source - wars, attacks, disasters, outbreaks, shocks are never dropped or watered down (Jaron
  2026-10-07: people may just need to know). THEN humor carries it: the hosts can be dry and darkly funny (Jaron's old
  Vex + Joe TikToks), joking at the absurdity and at the powerful, never at victims, and the joke comes after the fact,
  never instead of it - if a viewer can't tell what happened, the joke went too far.
  **No dark humor while wars are going on (Jaron 11/26/2026 12:39 AM):** "I just won't do dark humor in times of so many wars in relations to news." Wars, attacks, deaths, threats: straight and humane, no dark jokes. Light, warm humor on light stories is still fine. Revisit only when he says so. Alternate who speaks; either can lead a story.
- **Written for the ear.** Short sentences. Spell numbers the way they should be said ("six dollars and fifty-three
  cents", "one hundred five", "twenty twenty-six"). Write A.I., C.D.C., F.D.A. with periods so the synth spells them.
  Digits and symbols are fine in `strap`, `graphic` and `ticker`, which are read by eye.
- `strap`: the lower-third headline, ALL CAPS, under ~60 characters. `graphic`: `kicker`, `title`, up to 4 `stats`
  (`label`/`value`), up to 4 `bullets` — this is what the LED wall shows. `ticker`: 10-15 ALL-CAPS one-liners.
- `shot` on a line is optional (`wide`, `two`, `vex`, `joe`, `wall`); the director picks the rest.
- `writer`: say which job wrote it (e.g. "Claude, daily news job"). `sources` (episode level): the capture files you read, with URLs.
