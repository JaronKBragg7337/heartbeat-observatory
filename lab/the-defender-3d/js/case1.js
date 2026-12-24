// The Light on Canal Street. Everything anyone says, and why it matters. All of it is made up.
// WHAT REALLY HAPPENED (nobody in the game says this; it is in the sealed envelope):
//  Oct 17  Eli's last day. He hands Walter his key. Walter is $640 short, so he gives him an 1889 silver dollar and writes on the holder.
//  Oct 20  Walter gives alarm code 3 to his nephew Grant, who helps on weekends. Grant has a key.
//  Nov  2  The streetlight by the shop goes out. Nov 12 it is repaired.
//  Nov 10  2:14 AM Grant turns the alarm off with code 3, puts on a shop jacket from the hook, takes the tray, turns the alarm on again at 2:16 out of habit, and leaves at 2:17.
//          2:17 Dolores, awake for her pill, without her far glasses, sees a light jacket with a round patch 87 feet away in the dark. She thinks of Eli, who wore one for two years.
//          Eli is at home losing a chess game to somebody in Portugal: moves at 2:11, 2:16, 2:19.
//  Nov 13  Grant pays his $8,000 debt with the tray. He says it is worth nine thousand; without the gold piece it is about five hundred.
// A fact: t = the line in the record, w = how much it weighs for guilt (+) or for doubt (-), tag = what kind it is, cuts = which State facts it weakens and by how much, v = the same for what was taken being worth over $750
export const FACTS = {
  // ---- the State's side
  g_door: { t: 'There was no sign the door was forced.', w: .3, tag: 'police', by: 'pruitt' },
  g_key: { t: 'It looked like somebody with a key.', w: .7, tag: 'police', by: 'pruitt' },
  g_told: { t: 'Mrs. Whitcomb told the officer it was Eli.', w: .7, tag: 'eye', by: 'pruitt' },
  g_careful: { t: 'The first officer worked by the book.', w: .2, tag: 'police', by: 'pruitt' },
  g_face: { t: 'Mrs. Whitcomb saw a face at the door, "plain as day."', w: 2.0, tag: 'eye', by: 'dolores' },
  g_ident: { t: 'She says the man was Eli.', w: 1.0, tag: 'eye', by: 'dolores' },
  g_court: { t: 'She pointed at Eli in court.', w: .6, tag: 'eye', by: 'dolores' },
  g_sure: { t: 'She is certain. She has known him two years.', w: .8, tag: 'eye', by: 'dolores' },
  g_tan: { t: 'The man wore a tan work jacket.', w: .3, tag: 'hand', by: 'dolores' },
  g_spec: { t: 'She supposes he was stealing.', w: .5, tag: 'story', by: 'dolores' },
  g_walk: { t: 'She says she knows his walk and the way he stands.', w: .8, tag: 'eye', by: 'dolores' },
  g_code: { t: 'Alarm code 3 was used at 2:14 and 2:16 AM.', w: .9, tag: 'record', by: 'farrow' },
  g_codename: { t: 'Code 3 is listed as "Eli N."', w: .9, tag: 'record', by: 'farrow' },
  g_onlycode: { t: 'Nobody else could know the code.', w: .8, tag: 'record', by: 'farrow' },
  g_lineup: { t: 'She picked Eli from six photographs.', w: 1.0, tag: 'police', by: 'voss' },
  g_jacket: { t: 'A tan work jacket was in Eli\'s apartment.', w: .6, tag: 'hand', by: 'voss' },
  g_coin: { t: 'An 1889 silver dollar was in Eli\'s desk.', w: 1.5, tag: 'hand', by: 'voss' },
  g_match: { t: 'The missing tray had an 1889 in it.', w: .5, tag: 'hand', by: 'voss' },
  g_souv: { t: 'Thieves often keep a souvenir.', w: .5, tag: 'police', by: 'voss' },
  g_lawyer: { t: 'Eli asked for a lawyer right away.', w: .8, tag: 'police', by: 'voss' },
  g_nodoubt: { t: 'The detective has no doubt.', w: .6, tag: 'police', by: 'voss' },
  g_exper: { t: 'The witness, the code and the coin all point one way.', w: .7, tag: 'police', by: 'voss' },
  g_motive: { t: 'Eli told Walter, "You owe me."', w: .8, tag: 'story', by: 'walter' },
  g_only3: { t: 'Walter says only Eli ever had that code.', w: .7, tag: 'record', by: 'walter' },
  g_sad: { t: 'The robbery broke Walter\'s heart.', w: .4, tag: 'story', by: 'walter' },
  g_value: { t: 'Walter\'s records put the loss at $9,400.', w: 0, v: 3, tag: 'record', by: 'walter' },
  g_notthere: { t: 'The investigator wasn\'t there on November 10.', w: .3, tag: 'eye', by: 'okoro' },
  g_grantnice: { t: 'Grant says he was home asleep.', w: .5, tag: 'story', by: 'grant' },
  g_past: { t: 'Eli stole a jacket from a store when he was 19.', w: .9, tag: 'story', by: 'client' },
  g_anyone: { t: 'Somebody else could have used his chess account.', w: .3, tag: 'record', by: 'client' },
  // ---- yours
  f_flash: { t: 'The officer needed his flashlight on that sidewalk.', w: -.1, tag: 'light', by: 'pruitt', cuts: { g_face: .1 } },
  f_lamp: { t: 'The streetlight by the shop was out from November 2 to 12.', w: -.4, tag: 'light', by: 'record', cuts: { g_face: .4, g_ident: .3, g_told: .2 } },
  f_thought: { t: 'Mrs. Whitcomb thought that light was on. It was out.', w: -.4, tag: 'light', by: 'dolores', cuts: { g_face: .35, g_sure: .5, g_ident: .3 } },
  f_dist: { t: 'Her window is about 87 feet from the shop door.', w: 0, tag: 'light', by: 'dolores', cuts: { g_face: .12 } },
  f_pill: { t: 'She had just gotten up to take a sleeping pill.', w: 0, tag: 'eye', by: 'dolores', cuts: { g_face: .1, g_sure: .1 } },
  f_glasses: { t: 'Her glasses for distance were in their case.', w: -.2, tag: 'eye', by: 'dolores', cuts: { g_face: .4, g_ident: .3, g_sure: .2 } },
  f_first: { t: 'That night her words were "I think it might be the boy who used to work there."', w: -.3, tag: 'story', by: 'dolores', cuts: { g_sure: .8, g_ident: .3, g_told: .8 } },
  f_kind: { t: 'She says Eli was always kind to her.', w: -.2, tag: 'story', by: 'dolores' },
  f_patch: { t: 'She saw a round patch on the jacket.', w: -.2, tag: 'hand', by: 'dolores', cuts: { g_tan: .5 } },
  f_nopatch: { t: 'Eli\'s jacket has no patch, and never had one.', w: -.3, tag: 'hand', by: 'voss', cuts: { g_jacket: .8 } },
  f_hook: { t: 'One of the shop\'s four patched jackets is missing.', w: -.6, tag: 'hand', by: 'pruitt', cuts: { g_jacket: .4 } },
  f_leftout: { t: 'The missing jacket was left out of the police report.', w: -.5, tag: 'police', by: 'voss', cuts: { g_nodoubt: .3 } },
  f_noprints: { t: 'Nine clear fingerprints. None are Eli\'s.', w: -.6, tag: 'police', by: 'pruitt' },
  f_nocompare: { t: 'Nobody compared the prints with the family\'s.', w: -.4, tag: 'police', by: 'voss' },
  f_oldsheet: { t: 'The code list was printed two years ago.', w: 0, tag: 'record', by: 'farrow', cuts: { g_codename: .4, g_only3: .3 } },
  f_nocheck: { t: 'The alarm company never checked for changes.', w: -.1, tag: 'record', by: 'farrow', cuts: { g_codename: .3 } },
  f_code: { t: 'On October 20, code 3 was given to Grant Harlow.', w: -1.5, tag: 'record', by: 'record', cuts: { g_code: 1, g_codename: 1, g_only3: 1, g_onlycode: 1 } },
  f_knew: { t: 'The detective running the photo test knew which one was Eli.', w: -.1, tag: 'police', by: 'voss', cuts: { g_lineup: .4 } },
  f_two: { t: 'She touched photograph number two first.', w: -.2, tag: 'eye', by: 'voss', cuts: { g_lineup: .6, g_ident: .2, g_sure: .3 } },
  f_again: { t: 'The detective told her to look again.', w: -.2, tag: 'police', by: 'dolores', cuts: { g_lineup: .4 } },
  f_gap: { t: 'The coin spent a night in the detective\'s car.', w: -.1, tag: 'police', by: 'voss', cuts: { g_coin: .2 } },
  f_note: { t: 'The coin\'s holder says "E.N. Thank you. 10/17."', w: -.4, tag: 'hand', by: 'voss', cuts: { g_coin: .7, g_match: .5, g_souv: .8 } },
  f_gave: { t: 'Walter gave Eli that silver dollar himself.', w: -.8, tag: 'hand', by: 'walter', cuts: { g_coin: 1, g_match: 1, g_souv: 1 } },
  f_giftsaid: { t: 'Eli always said the coin was a gift.', w: 0, tag: 'story', by: 'voss', cuts: { g_coin: .1 } },
  f_noother: { t: 'Police never checked who else had a key.', w: -.6, tag: 'police', by: 'voss', cuts: { g_key: .4, g_nodoubt: .4 } },
  f_honest: { t: 'In two years with Eli, nothing ever went missing.', w: -.5, tag: 'story', by: 'walter', cuts: { g_motive: .2 } },
  f_keyback: { t: 'Eli handed back his key on October 17.', w: -.5, tag: 'record', by: 'walter', cuts: { g_key: .7 } },
  f_owed: { t: 'Walter really did owe Eli $640.', w: 0, tag: 'story', by: 'walter', cuts: { g_motive: .5 } },
  f_gold: { t: 'The gold piece was sold on September 30.', w: -.1, v: -2.4, tag: 'record', by: 'walter', cuts: { g_sad: .3 } },
  f_claim: { t: 'Grant filled in the insurance claim.', w: -.4, v: -.6, tag: 'record', by: 'walter' },
  f_view: { t: 'From her window, in that light, you can\'t tell who is at the door.', w: -.5, tag: 'light', by: 'okoro', cuts: { g_face: .6, g_ident: .4, g_court: .4 } },
  f_grantkey: { t: 'Grant has a key to the shop.', w: -.5, tag: 'story', by: 'grant', cuts: { g_key: .5 } },
  f_debt: { t: 'Three days after, Grant paid back $8,000 and couldn\'t say how.', w: -1.3, tag: 'story', by: 'grant' },
  f_home: { t: 'Eli swears he was at home.', w: -.4, tag: 'story', by: 'client' },
  f_chess: { t: 'Eli\'s chess account made moves at 2:11, 2:16 and 2:19.', w: -1.1, tag: 'record', by: 'client' },
  f_giftme: { t: 'Eli says Walter gave him the coin.', w: -.1, tag: 'story', by: 'client', cuts: { g_coin: .3 } },
  f_deny: { t: 'Eli says he would never do that to Walter.', w: -.3, tag: 'story', by: 'client' },
  f_told: { t: 'Eli told the jury about his past himself.', w: -.1, tag: 'story', by: 'client', cuts: { g_past: .6 } }
};
// two things that mean little apart and a lot together
export const LINKS = [
  { a: 'f_patch', b: 'f_nopatch', w: -.9, t: 'The man had a patch. Eli\'s jacket never did.' },
  { a: 'f_patch', b: 'f_hook', w: -.7, t: 'A patched jacket went out that door, and it came off the shop\'s own hook.' },
  { a: 'f_lamp', b: 'f_glasses', w: -.6, t: 'No light, and no glasses.' },
  { a: 'f_code', b: 'f_debt', w: -.9, t: 'Grant had the code, and three days later he had the money.' },
  { a: 'f_code', b: 'f_grantkey', w: -.6, t: 'Grant had the code and the key.' },
  { a: 'f_first', b: 'f_two', w: -.5, t: 'First "I think." Then the wrong photograph. Only later, "certain."' },
  { a: 'f_keyback', b: 'f_noother', w: -.4, t: 'Eli had no key, and nobody asked who did.' }
];
// what you can find out before and during the trial, and where
export const KNOW = {
  k_view: 'You stood at Mrs. Whitcomb\'s window.', k_lamp: 'The lamp by the shop was out when it happened.', k_glasses: 'Her glasses for distance sit on the dresser, across the room.',
  k_hook: 'The shop has four jacket hooks and three jackets.', k_first: 'What Mrs. Whitcomb said that first night.', k_lineup: 'She touched number two first.', k_change: 'Codes can be given to someone else.',
  k_code: 'Code 3 went to G. Harlow.', k_patch: 'The jacket from Eli\'s home has no patch.', k_note: 'There is writing on the back of the coin holder.', k_gap: 'Nobody signed for the coin overnight.',
  k_gold: 'The gold piece was already sold.', k_chess: 'Eli was playing chess online.', k_past: 'Eli was caught shoplifting at 19.', k_debt: 'Grant paid back a big debt that week.', k_demo: 'Okoro will stand at the window with the lamp off.'
};
export const NAMES = { judge: 'Judge Ellery', prosecutor: 'Conrad Pell', partner: 'Ines', client: 'Eli', clerk: 'Clerk', bailiff: 'Bailiff', guard: 'Deputy Reyes', reporter: 'Court reporter', helper: 'Ms. Hsu', pruitt: 'Officer Pruitt', dolores: 'Mrs. Whitcomb', farrow: 'Mr. Farrow', voss: 'Detective Voss', walter: 'Mr. Harlow', grant: 'Grant Harlow', okoro: 'Sam Okoro', you: 'You' };
export const ROLES = { judge: 'Runs the trial and rules on the law. Does not decide who is guilty.', prosecutor: 'Speaks for the State. Has to prove the charge.', helper: 'Assistant prosecutor.', partner: 'Your partner. Ask Ines when you are stuck.', client: 'Your client. The big choices are up to Eli.', clerk: 'Keeps the exhibits and swears in the witnesses.', bailiff: 'Keeps the room safe and in order.', reporter: 'Types every word. That is the record.', guard: 'Runs the front door.', pruitt: 'First officer at the shop.', dolores: 'Lives across the street.', farrow: 'Looks after the shop\'s alarm.', voss: 'Ran the case for the police.', walter: 'Owns Harlow Coins.', grant: 'Walter\'s nephew.', okoro: 'Investigator for the defense.' };
// ---- papers in the file. Tap a line to underline it. k = what you learn
export const PAPERS = [
  { id: 'p_report', name: 'Officer Pruitt\'s report', lines: [['Nov 10. Call at 2:21 AM, 114 Canal Street.'], ['Front door closed, not locked. No damage.'], ['Neighbor D. Whitcomb, 71, saw a man leave the shop at 2:17.'], ['Her words: "I think it might be the boy who used to work there."', 'k_first'], ['Tan jacket with a round patch on the chest.', 'k_first'], ['Eleven photographs taken. Nine clear fingerprints.']] },
  { id: 'p_lineup', name: 'Notes from the photo test', lines: [['Nov 11, 10:30 AM. Six photographs, numbered.'], ['Shown by Det. C. Voss.'], ['Witness touches number two. "Is this him?"', 'k_lineup'], ['Told to take her time and look again.', 'k_lineup'], ['Witness picks number four. "The one from the shop."']] },
  { id: 'p_alarm', name: 'Alarm record', lines: [['Nov 9, 6:02 PM. Alarm ON. Code 1.'], ['Nov 10, 2:14 AM. Alarm OFF. Code 3.'], ['Nov 10, 2:16 AM. Alarm ON. Code 3.'], ['List of codes attached: 1 Walter H., 2 June H., 3 Eli N.'], ['List printed when the system was put in, two years ago.', 'k_change']] },
  { id: 'p_sales', name: 'The shop\'s sales book', lines: [['Sept 28. Two Morgan dollars. $76.'], ['Sept 30. 1907 gold piece. $8,870. Paid in full.', 'k_gold'], ['Oct 3. Box of foreign coins. $20.'], ['Oct 17. E. Navarro, last day.']] },
  { id: 'p_late', name: 'Handed over this morning: 214 pages', late: true, lines: [['Page 1. Copies of the shop\'s phone bills.'], ['Page 88. Alarm test, September. Passed.'], ['Page 131. Northgate Alarm, Oct 20: "As you asked, code 3 now belongs to G. Harlow."', 'k_code'], ['Page 190. Window cleaning, paid.']] }
];
export const EXHIBITS = {
  jacket: { name: 'The jacket from Eli\'s apartment', k: 'k_patch', find: 'No patch. No needle holes where one could have been.', side: 'front' },
  coin: { name: 'The 1889 silver dollar', k: 'k_note', find: 'Someone wrote on the back: "E.N. Thank you. 10/17."', side: 'back', k2: 'k_gap', find2: 'The label: sealed Nov 11, 9:40 PM. Next signature: Nov 12, 4:15 PM.' },
  tray: { name: 'A coin tray like the missing one', find: 'Room for twenty coins. Walter says fifteen were in it.' }
};
// ---- before the trial
export const START = {
  street: [
    ['partner', 'There it is. Harlow Coins. Somebody took a tray of coins from there in the middle of the night, and they say it was Eli. The trial starts in the morning, so this is our last look.'],
    ['partner', 'Mrs. Whitcomb says we can go up to her room. That\'s her window, second floor. Go and see what she could see.']
  ],
  window_on: [['partner', 'With the light on, you can see the door pretty well. That isn\'t good for Eli.']],
  tag: [['partner', 'Wait. Read that tag. Reported out November second. Repaired November twelfth.'], ['partner', 'The robbery was the tenth. This lamp was dark.']],
  window_off: [['partner', 'So that\'s what she really had. A jacket. I can\'t see a face at all.']],
  glasses: [['partner', 'Her glasses for distance. They\'re all the way over here. The window is over there.']],
  hook: [['partner', 'Four hooks. Three jackets.']],
  keypad: [['partner', 'Everybody who works here gets their own code. The State says it was Eli\'s.']],
  tray: [['partner', 'Fourteen silver dollars and one gold piece. That\'s what Walter says was in it.']],
  okoro: { ask: 'Sam Okoro is our investigator. He has time for two of these before the trial.', opts: [
    { id: 'demo', t: 'Stand at the window at 2:17 with the lamp switched off', say: 'I\'ll get the city to turn it off for an hour. I\'ll bring my brother to stand at the door.', k: 'k_demo' },
    { id: 'money', t: 'Find out who else had a key, and what they did that week', say: 'I\'ve been asking around already. There\'s a nephew, Grant. He owed a man eight thousand dollars. Paid it all back on November thirteenth.', k: 'k_debt' },
    { id: 'chess', t: 'Check where Eli says he was', say: 'I looked this afternoon. He plays chess on his computer, and the website kept the times. Two eleven, two sixteen, two nineteen, all from his place.', k: 'k_chess' } ] }
};
export const CLIENT = [
  { ask: 'Eli is waiting on a bench in the hall. What do you say first?', opts: [
    { t: 'How did you sleep?', trust: 2, say: [['client', 'I didn\'t. I keep hearing her say my name. Mrs. Whitcomb. I used to carry her groceries.']] },
    { t: 'Did you do it?', trust: 0, say: [['client', 'No. I told the detective, I told Ines, and now I\'m telling you. No.']] },
    { t: 'Let me do the talking today.', trust: -1, say: [['client', 'Okay. I guess that\'s what lawyers say.']] } ] },
  { ask: 'He looks at his hands.', opts: [
    { t: 'Is there anything the State could surprise me with?', trust: 1, k: 'k_past', say: [['client', 'When I was nineteen I took a jacket from a store. I got caught. I paid for it and did the service. I should have told you sooner.']] },
    { t: 'What were you doing that night, minute by minute?', trust: 1, k: 'k_chess', say: [['client', 'It\'s dumb. I was up playing chess with somebody in Portugal. I lost. I didn\'t think it mattered.']] },
    { t: 'Tell me about the silver dollar.', trust: 1, say: [['client', 'Walter gave it to me on my last day. He was short on my check, and he felt bad. He wrote something on the back.']] } ] }
];
export const OFFER = {
  scene: [['prosecutor', 'Counselor. One offer, and it ends when the judge walks in.'], ['prosecutor', 'He pleads to theft, the smaller charge. A year on probation, no jail. If he loses today, he\'s looking at three years.']],
  advise: [
    { id: 'fight', t: 'Tell Eli you think you can win', say: [['client', 'Then I want to fight. I didn\'t do this.']] },
    { id: 'both', t: 'Tell him the good and the bad, and let him choose', trust: 2, say: [['client', 'So it\'s my call. … If I say I did it, I have to say it to Walter. I can\'t. I want the trial.']] },
    { id: 'take', t: 'Tell him to take it', trust: -2, say: [['client', 'You want me to say I stole from him?']] } ],
  low: [['client', 'If you don\'t believe we can win, I\'m scared to try. I\'ll take the deal.']], stay: [['client', 'No. I\'m not going to say something that isn\'t true.']],
  no: [['partner', 'He says no, Mr. Pell.'], ['prosecutor', 'Then I\'ll see you both inside.']]
};
export const LATE = { scene: [['prosecutor', 'These came in from the owner. Two hundred and fourteen pages. We just found them.']], opts: [
  { id: 'judge', t: 'Tell the judge it\'s too late to hand this over', say: [['you', 'Your Honor, the State gave us two hundred and fourteen pages five minutes ago.'], ['judge', 'Mr. Pell, that is not how we do things here. The defense will have an hour to read, and the jury will be told why we are starting late.']], gives: 'k_code' },
  { id: 'take', t: 'Take the box and say nothing', say: [['partner', 'I\'ll put it with the other papers. Look at it when you can.']] } ] };
// ---- the panel. mult = how much each kind of fact weighs for them, base = where they start, need = how sure they have to be, talk = how much they speak up, stub = how hard they are to move
export const JURORS = {
  j1: { n: 'Marcy Dunn', job: 'Night nurse', age: 44, base: .1, need: 3.4, talk: 1.0, stub: .4, m: { eye: 1.3, light: 1.1 }, say: 'I work nights. You learn what tired eyes do.' },
  j2: { n: 'Ray Kubiak', job: 'City bus driver', age: 58, base: .3, need: 3.2, talk: 1.1, stub: .5, m: { light: 1.6, record: .8 }, say: 'Thirty years behind the wheel. Mostly the late route.' },
  j3: { n: 'Priya Raman', job: 'Accountant', age: 36, base: 0, need: 3.5, talk: .8, stub: .5, m: { record: 1.6, story: .7 }, say: 'I like things that add up.' },
  j4: { n: 'Otis Bell', job: 'Retired electrician', age: 67, base: 0, need: 3.6, talk: 1.2, stub: .6, m: { light: 1.8, eye: .9 }, say: 'I put up half the lamps in this town.' },
  j5: { n: 'Hannah Voigt', job: 'Barista, art student', age: 23, base: -.3, need: 3.6, talk: .6, stub: .2, m: { eye: 1.3, hand: 1.2 }, say: 'I draw faces. They\'re harder than people think.' },
  j6: { n: 'Luis Montero', job: 'Restaurant owner', age: 41, base: .9, need: 3.0, talk: 1.1, stub: .6, m: { story: 1.2, record: 1.0 }, say: 'Somebody broke into my place four years ago. They never caught him.', flag: 'Was robbed once' },
  j7: { n: 'Beth Lindgren', job: 'School librarian', age: 52, base: 0, need: 3.5, talk: .9, stub: .4, m: { story: 1.4 }, say: 'I notice the words people use.' },
  j8: { n: 'Darnell Hayes', job: 'Warehouse manager', age: 35, base: .1, need: 3.4, talk: 1.0, stub: .4, m: { hand: 1.6, record: 1.2 }, say: 'If something\'s missing on my floor, I count until I find it.' },
  j9: { n: 'Evelyn Sato', job: 'Retired piano teacher', age: 70, base: .1, need: 3.5, talk: .7, stub: .5, m: { story: 1.3, eye: 1.1 }, say: 'I listen for what people leave out.' },
  j10: { n: 'Kevin Tran', job: 'Software tester', age: 29, base: 0, need: 3.6, talk: .8, stub: .4, m: { record: 1.5 }, say: 'I look for the one step nobody checked.' },
  j11: { n: 'Gloria Reed', job: 'Insurance clerk', age: 61, base: .5, need: 3.1, talk: 1.0, stub: .5, m: { record: 1.3, police: .9 }, say: 'I read claims all day long.', flag: 'Trusts the police' },
  j12: { n: 'Tom Hadley', job: 'Hardware store owner', age: 49, base: .4, need: 3.2, talk: .9, stub: .5, m: { hand: 1.6 }, say: 'I collect old coins, a little. I cut keys for a living.', flag: 'Has a store too' },
  j13: { n: 'Nadia Kessler', job: 'Optician', age: 33, base: 0, need: 3.5, talk: .8, stub: .4, m: { eye: 1.7, light: 1.3 }, say: 'I fit glasses. I hear what people think they can see.' },
  j14: { n: 'Frank Dolan', job: 'Retired police sergeant', age: 64, base: .7, need: 3.2, talk: 1.3, stub: .7, m: { police: 1.4, story: .7 }, say: 'Thirty years on the force. We tried to get it right.', flag: 'Was a police officer' },
  j15: { n: 'Simone Avery', job: 'Delivery driver', age: 27, base: -.1, need: 3.5, talk: .8, stub: .3, m: { light: 1.4, record: 1.1 }, say: 'I read house numbers in the dark for a living.' },
  j16: { n: 'Carl Jensen', job: 'Farmer', age: 55, base: .5, need: 3.0, talk: .8, stub: .8, m: { story: 1.2, record: .8 }, say: 'I like people to say what they mean.' }
};
export const PANEL = [
  { id: 'robbed', q: 'Has anyone here ever been robbed?', a: [['j6', 'My restaurant, four years ago. They never caught him. I still think about it.'], ['j12', 'Shoplifters. It comes with having a store.']], show: { j6: 'Still angry about a robbery', j12: 'Has had things stolen' } },
  { id: 'police', q: 'If the police arrest somebody, is he probably guilty?', a: [['j11', 'Well, they must have had a reason.'], ['j14', 'I was on the force thirty years. A good arrest and a good case aren\'t the same thing.']], show: { j11: 'Leans toward the police', j14: 'Knows how police should work' } },
  { id: 'wrong', q: 'Who has ever been sure about something they saw, and been wrong?', a: [['j13', 'Every day. People tell me they see fine, and then they read me the wrong letters.'], ['j9', 'I once waved at a stranger for a whole block. I was certain it was my sister.']], show: { j13: 'Knows how eyes fail', j9: 'Knows people make mistakes' } },
  { id: 'silent', q: 'If Eli doesn\'t testify, will you hold that against him?', a: [['j16', 'I would. If I didn\'t do it, I\'d stand up and say so.'], ['j3', 'No. The State has to prove it. He doesn\'t have to prove anything.']], show: { j16: 'Would hold silence against Eli', j3: 'Follows the rules' }, cause: 'j16' },
  { id: 'nights', q: 'Does anybody work at night?', a: [['j2', 'Last bus out. You\'d be surprised what you can\'t see out there.'], ['j15', 'I deliver until midnight in winter. Porch lights are my best friend.']], show: { j2: 'Drives at night', j15: 'Works in the dark' } },
  { id: 'numbers', q: 'Who here checks the numbers twice?', a: [['j3', 'Three times.'], ['j10', 'It\'s kind of my whole job.'], ['j8', 'Every shift.']], show: { j3: 'Checks everything', j10: 'Looks for missed steps', j8: 'Counts everything' } }
];
export const OPENING = {
  state: ['Good morning. This is a simple case.', 'On November tenth, a little after two in the morning, a man used a code to turn off an alarm, and he took a tray of coins from a shop that has been on Canal Street for seventy years.', 'A neighbor saw his face. The code was his. And one of the coins was in his desk.', 'His name is Eli Navarro. When you have heard it all, I will ask you to say so.'],
  themes: [
    { id: 'honest', t: 'She is honest. She is also mistaken.', say: ['Mrs. Whitcomb is a good neighbor and an honest woman. She will tell you what she believes.', 'But being honest and being right are two different things, and somebody\'s freedom depends on the difference.'], tags: ['eye', 'light'], like: 1 },
    { id: 'rush', t: 'They stopped looking too soon.', say: ['By breakfast on November eleventh, the police had a name. So they stopped looking.', 'Listen today for the questions nobody asked. They matter as much as the answers.'], tags: ['police', 'record'], like: 0 },
    { id: 'proof', t: 'It is their job to prove it.', say: ['Eli Navarro doesn\'t have to prove anything to you. Mr. Pell does. Every part of it, beyond a reasonable doubt.', 'So when he shows you a piece, turn it over. Look at the back.'], tags: ['hand', 'story'], like: 0 } ],
  promises: [
    { id: 'window', t: 'Promise: you will see what she could see', say: 'Before this is over, you will know exactly what can be seen from that window.', keep: ['f_view', 'f_thought', 'f_lamp'] },
    { id: 'where', t: 'Promise: you will hear where Eli was', say: 'You will learn where Eli was at two seventeen that morning. He was at home.', keep: ['f_chess', 'f_home'] },
    { id: 'other', t: 'Promise: you will hear about somebody else', say: 'And you will hear about somebody else who had that code.', keep: ['f_code'] },
    { id: 'none', t: 'Promise nothing', say: 'I won\'t promise you anything today, except that I\'ll ask the questions you would want asked.', keep: null } ]
};
// ---- the witnesses for the State.  direct: q, a, f = facts, o = grounds that work, alt = what is asked instead.  cross: need, q, a, more, f, k, o = ground the State uses, commit, like
export const GROUNDS = { hearsay: ['Hearsay', 'Repeating what somebody else said, to prove it is true.'], leading: ['Leading', 'The question puts the answer in the witness\'s mouth.'], guess: ['Guessing', 'The witness is asked to guess, not to say what they know.'], relevant: ['Not relevant', 'It doesn\'t help decide the case.'], jury: ['That\'s for the jury', 'The witness is asked to decide the case.'], rights: ['His rights', 'Using a right, like asking for a lawyer, is never evidence.'], badger: ['Arguing', 'Fighting with the witness instead of asking.'] };
export const WIT = {
  pruitt: { oath: 1, direct: [
    { q: 'Officer Pruitt, how long have you been with the police here?', a: 'Six years, sir.' },
    { q: 'What brought you to Canal Street on November tenth?', a: 'A call at two twenty-one in the morning. A neighbor saw a man leaving the coin shop.' },
    { q: 'What did you find?', a: 'The front door was closed, but it wasn\'t locked. No broken glass. No marks on the frame. A tray was gone from the counter.', f: ['g_door'] },
    { q: 'So it had to be somebody with a key, correct?', a: 'That\'s how it looked to me. Somebody with a key.', f: ['g_key'], o: ['leading', 'guess'], alt: { q: 'Did you see any damage to the door?', a: 'No, sir. None.' } },
    { q: 'And you spoke with Mrs. Whitcomb?', a: 'I did. She was shaken up, but she was clear.' },
    { q: 'What did she tell you?', a: 'She told me it was the young man who used to work there. Eli.', f: ['g_told'], o: ['hearsay'], alt: { q: 'After you spoke with her, what did you do?', a: 'I wrote it all down and gave it to Detective Voss.' } },
    { q: 'Did you take photographs?', a: 'Eleven of them, before anybody touched anything.' } ],
  cross: [
    { id: 'flash', q: 'Did you have your flashlight out on that sidewalk?', a: 'I did. I needed it.', f: ['f_flash'] },
    { id: 'lamp', need: ['k_lamp'], q: 'This is the city\'s repair record. The lamp by the shop, out from November second to November twelfth. Does that explain the flashlight?', a: 'Yes. It does. That lamp was out.', f: ['f_lamp'] },
    { id: 'words', need: ['k_first'], q: 'You wrote down Mrs. Whitcomb\'s exact words. Would you read them to us?', a: 'It says, quote, I think it might be the boy who used to work there.', more: [['you', 'Not "it was Eli."'], ['pruitt', 'No. Not that night.']], f: ['f_first'], oIf: s => s.rec.g_told ? null : 'hearsay' },
    { id: 'hook', need: ['k_hook'], q: 'Your fourth photograph shows the jacket hooks in the shop. How many hooks are there?', a: 'Four.', more: [['you', 'And how many jackets?'], ['pruitt', 'Three. One hook is empty.']], f: ['f_hook'] },
    { id: 'prints', q: 'You found nine clear fingerprints. How many of them are Eli Navarro\'s?', a: 'None that I know of.', f: ['f_noprints'] },
    { id: 'why', open: 1, q: 'Why should this jury trust the way you handled that night?', a: 'Because the first hour matters most, and I did it by the book. Every step.', f: ['g_careful'] },
    { id: 'mean', q: 'You made up your mind about my client before the sun came up, didn\'t you?', a: 'No, I did not.', o: 'badger', like: -1 } ] },
  dolores: { oath: 1, kind: 1, direct: [
    { q: 'Mrs. Whitcomb, where do you live?', a: 'Across from the coin shop. Second floor, in the front. Thirty-three years now.' },
    { q: 'Were you awake at two seventeen that morning?', a: 'I was. I don\'t sleep well. I had gotten up to take my pill.' },
    { q: 'Tell us what you saw.', a: 'A man came out of the shop and pulled the door shut. Then he stopped, and he looked up, right at my window.' },
    { q: 'Could you see his face?', a: 'Yes. Plain as day.', f: ['g_face'] },
    { q: 'It was the defendant you saw, wasn\'t it?', a: 'Yes. It was Eli.', f: ['g_ident'], o: ['leading'], alt: { q: 'Is that man in this room?', a: 'He\'s sitting right there. In the gray suit.', f: ['g_court'] } },
    { q: 'How sure are you?', a: 'I\'m certain. I\'ve known that boy for two years. He used to carry my groceries.', f: ['g_sure'] },
    { q: 'What was he wearing?', a: 'A tan work jacket. Like they wear at the shop.', f: ['g_tan'] },
    { q: 'And what do you think he was doing there at that hour?', a: 'Well, stealing, I suppose. What else would he be doing?', f: ['g_spec'], o: ['guess'] } ],
  cross: [
    { id: 'kind', q: 'Good morning, Mrs. Whitcomb. Eli was good to you, wasn\'t he?', a: 'Always. That\'s what makes this so hard.', f: ['f_kind'], like: 1 },
    { id: 'dist', q: 'It\'s almost ninety feet from your window to that door. Does that sound right?', a: 'If you say so. It\'s across the street and down a ways.', f: ['f_dist'] },
    { id: 'pill', q: 'You had just gotten up, in the dark, to take a sleeping pill?', a: 'Yes. I take one around two, if I\'m still awake.', f: ['f_pill'] },
    { id: 'glass0', unless: ['k_glasses'], q: 'Do you wear glasses?', a: 'These are for reading. I have others for far away.', k: 'k_glasses' },
    { id: 'glass', need: ['k_glasses'], q: 'You have glasses for far away. When you went to the window, where were they?', a: 'Oh. On the dresser, I suppose. In the case.', f: ['f_glasses'] },
    { id: 'light', q: 'Was the streetlight by the shop on?', a: 'Yes. There\'s always a light there.', commit: 'light' },
    { id: 'lamp', need: ['k_lamp'], strong: 'light', q: 'The city says that lamp was out from the second to the twelfth of November. Did you know that?', a: 'No. I thought it was on. I would have sworn it was on.', f: ['f_lamp', 'f_thought'] },
    { id: 'sure', q: 'Today you told Mr. Pell that you\'re certain.', a: 'Yes. I am.', commit: 'sure' },
    { id: 'words', need: ['k_first'], strong: 'sure', q: 'A few minutes after it happened, you told the officer, "I think it might be the boy who used to work there." Were those your words?', a: 'Yes. I suppose they were.', f: ['f_first'] },
    { id: 'patch', need: ['k_first'], q: 'You told the officer about a patch on that jacket. What did it look like?', a: 'It was round. On the chest, right here. Like the shop\'s.', f: ['f_patch'] },
    { id: 'two', need: ['k_lineup'], q: 'When the detective showed you the six photographs, you touched number two first. Do you remember that?', a: 'I did. I wasn\'t sure which one was him.', more: [['you', 'And what did the detective say?'], ['dolores', 'She said to take my time, and look again.']], f: ['f_two', 'f_again'] },
    { id: 'why', open: 1, q: 'If you weren\'t sure, why did you say it was Eli?', a: 'Because I know his walk. I know the way he stands. I\'ve watched him sweep that sidewalk a hundred times.', f: ['g_walk'] },
    { id: 'mean', q: 'You\'re seventy-one. Is your memory as good as it used to be?', a: 'It\'s good enough, thank you.', o: 'badger', like: -2 } ] },
  farrow: { oath: 1, direct: [
    { q: 'What do you do, Mr. Farrow?', a: 'I\'m with Northgate Alarm. I look after the system at the coin shop.' },
    { q: 'Does that system keep a record?', a: 'Every time it goes on or off. It saves the time, and which code was used.' },
    { q: 'What does it say for November tenth?', a: 'Off at two fourteen in the morning. Back on at two sixteen. Code three, both times.', f: ['g_code'] },
    { q: 'And code three belonged to the defendant?', a: 'That\'s what our list says. Eli N.', f: ['g_codename'] },
    { q: 'So the defendant was standing in that shop at two fourteen, wasn\'t he?', a: 'He must have been.', f: ['g_onlycode'], o: ['leading', 'guess', 'jury'], alt: { q: 'Is the clock on that system correct?', a: 'It checks itself every night.' } } ],
  cross: [
    { id: 'sheet', q: 'That list of names. When was it printed?', a: 'When the system went in. Two years ago.', f: ['f_oldsheet'] },
    { id: 'change', q: 'Can a code be given to somebody else?', a: 'Sure. The owner calls us, and we change the name.', k: 'k_change' },
    { id: 'check', need: ['k_change'], q: 'Before you came here today, did you check whether code three had changed hands?', a: 'No. Nobody asked me to.', f: ['f_nocheck'] },
    { id: 'letter', need: ['k_code'], q: 'This letter is from your own company. October twentieth. Would you read the last line?', a: 'As you asked, code three now belongs to G. Harlow.', more: [['you', 'Not Eli Navarro.'], ['farrow', 'No. Not since October.']], f: ['f_code'] },
    { id: 'habit', q: 'Who turns an alarm back on after robbing a place?', a: 'Somebody who\'s used to doing it, I guess.', o: 'guess' },
    { id: 'why', open: 1, q: 'How could anybody else have known the code?', a: 'They couldn\'t. That\'s the whole point of a code.', f: ['g_onlycode'] } ] },
  voss: { oath: 1, direct: [
    { q: 'Detective Voss, how did you come to the defendant?', a: 'The neighbor named him, and he had lost his job there three weeks before.' },
    { q: 'Did you show Mrs. Whitcomb photographs?', a: 'Six of them. She picked number four. That\'s the defendant.', f: ['g_lineup'] },
    { q: 'What did you find in his apartment?', a: 'A tan work jacket by the door. And in his desk, an 1889 silver dollar.', f: ['g_jacket', 'g_coin'] },
    { q: 'Was there an 1889 in the missing tray?', a: 'It\'s on the owner\'s list. Yes.', f: ['g_match'] },
    { q: 'In your experience, do thieves keep a souvenir?', a: 'All the time.', f: ['g_souv'], o: ['guess', 'relevant', 'jury'], alt: { q: 'Did he explain the coin?', a: 'He said it was a gift.', f: ['f_giftsaid'] } },
    { q: 'When you arrested him, did he ask for a lawyer?', a: 'Before I finished my sentence.', f: ['g_lawyer'], o: ['rights', 'relevant'], disregard: 1 },
    { q: 'Detective, is there any doubt in your mind that he did this?', a: 'None at all.', f: ['g_nodoubt'], o: ['jury', 'guess'] } ],
  cross: [
    { id: 'knew', q: 'When you laid out those six photographs, you already knew which one was Eli?', a: 'Yes. It was my case.', f: ['f_knew'] },
    { id: 'two', need: ['k_lineup'], q: 'Your own notes say she touched number two first.', a: 'She wasn\'t sure yet. I told her to look again.', f: ['f_two'] },
    { id: 'prints', q: 'Nine clear fingerprints. Did you compare them with the family\'s?', a: 'No. We compared them with the defendant\'s.', more: [['you', 'And?'], ['voss', 'No match.']], f: ['f_noprints', 'f_nocompare'] },
    { id: 'patch', need: ['k_patch'], ex: 'jacket', q: 'Would you hold up the jacket? Is there a patch on it?', a: 'No.', more: [['you', 'Any sign that there ever was one? A thread? A needle hole?'], ['voss', 'No. There isn\'t.']], f: ['f_nopatch'] },
    { id: 'note', need: ['k_note'], ex: 'coin', q: 'Detective, did you ever turn that coin holder over?', a: 'No. I wrote down the coin.', more: [['you', 'Please turn it over now, and read it to the jury.'], ['voss', 'E.N. Thank you. Ten seventeen.']], f: ['f_note'] },
    { id: 'gap', need: ['k_gap'], ex: 'coin', q: 'You sealed this bag at nine forty at night. Nobody signed for it until the next afternoon. Where was it?', a: 'In my car. It was locked.', f: ['f_gap'] },
    { id: 'hook', need: ['k_hook'], q: 'The owner told you that one of the shop\'s own jackets was missing. Is that in your report?', a: 'No. It isn\'t.', f: ['f_hook', 'f_leftout'] },
    { id: 'other', q: 'Who else had a key to that shop?', a: 'The family, I assume.', more: [['you', 'You assume. Did you check?'], ['voss', 'I had an eyewitness.']], f: ['f_noother'] },
    { id: 'why', open: 1, q: 'Why were you in such a hurry to arrest him?', a: 'Because in nineteen years, when the witness, the code and the coin all point one way, that\'s usually the man.', f: ['g_exper'] } ] },
  walter: { oath: 1, kind: 1, direct: [
    { q: 'Mr. Harlow, how long have you had the shop?', a: 'Forty-one years. It was my father\'s before that.' },
    { q: 'Did the defendant work for you?', a: 'For two years. He was good with people. I\'ll say that.' },
    { q: 'How did that end?', a: 'I had to let him go. October seventeenth. Business was slow, and he was upset about his last check.' },
    { q: 'What did he say to you?', a: 'He said, "You owe me, Walter." He said it twice.', f: ['g_motive'], trap: 'What the defendant himself said can come in, counsel.' },
    { q: 'And nobody but the defendant ever had code three, isn\'t that right?', a: 'That\'s right.', f: ['g_only3'], o: ['leading'], alt: { q: 'Who used code three?', a: 'Eli did, when he worked for me.' } },
    { q: 'What was taken?', a: 'A whole tray. Fourteen silver dollars, and a gold piece. My records put it at nine thousand four hundred dollars.', f: ['g_value'] },
    { q: 'How did you feel, walking in that morning?', a: 'Like somebody had died. My wife picked out those cases.', f: ['g_sad'], o: ['relevant'] } ],
  cross: [
    { id: 'trust', q: 'In the two years Eli worked for you, did anything ever go missing?', a: 'No. Not once.', f: ['f_honest'], like: 1 },
    { id: 'key', q: 'On his last day, he gave you back his key?', a: 'He did. He put it right in my hand.', f: ['f_keyback'] },
    { id: 'owed', q: 'When he said you owed him, was he right?', a: 'Six hundred and forty dollars. I was short that month. I meant to pay him.', f: ['f_owed'] },
    { id: 'letter', need: ['k_code'], q: 'On October twentieth, you asked the alarm company to give code three to somebody. Who was it?', a: 'That was… Grant. My nephew. He helps on weekends.', f: ['f_code'] },
    { id: 'gave', need: ['k_note'], ex: 'coin', q: 'Would you look at the back of this coin holder? Whose writing is that?', a: 'That\'s mine.', more: [['you', 'What does it say?'], ['walter', 'E.N. Thank you. … I gave him that. The day he left. Oh, I forgot. I gave it to him.']], f: ['f_note', 'f_gave'] },
    { id: 'gold', need: ['k_gold'], q: 'This is your sales book. What did you sell on September thirtieth?', a: 'The gold piece. The 1907. I had forgotten that.', more: [['you', 'So it wasn\'t in the tray.'], ['walter', 'No. It couldn\'t have been.']], f: ['f_gold'] },
    { id: 'claim', q: 'Who filled in the insurance claim?', a: 'Grant did. He\'s good with forms.', f: ['f_claim'] },
    { id: 'hook', need: ['k_hook'], q: 'How many of those patched jackets does the shop own?', a: 'Four. One for each hook. One\'s been gone since that night.', f: ['f_hook'] },
    { id: 'mean', q: 'You made up that number to get the insurance money, didn\'t you?', a: 'I never took a dishonest dollar in my life.', o: 'badger', like: -2 } ] }
};
export const ORDER = ['pruitt', 'dolores', 'farrow', 'voss', 'walter'];
// ---- your witnesses.  Here you may not lead. State = Mr. Pell's questions to them, with grounds you can use
export const MINE = {
  okoro: { oath: 1, need: ['k_demo'], ask: [
    { id: 'what', q: 'Mr. Okoro, what did I ask you to do?', a: 'Stand at Mrs. Whitcomb\'s window at two seventeen in the morning, with the streetlight switched off, the way it was.' },
    { id: 'see', after: 'what', q: 'What could you see at the shop door?', a: 'A person in a light jacket. I couldn\'t tell you who. And it was my own brother standing there.', f: ['f_view'], screen: 'view' },
    { id: 'lead', q: 'So nobody could have seen a face from there, could they?', a: 'No.', o: 'leading' },
    { id: 'lamp', need: ['k_lamp'], q: 'What did the city\'s records show about that lamp?', a: 'Out on November second. Repaired on the twelfth.', f: ['f_lamp'] } ],
  state: [ { q: 'The defense is paying you, Mr. Okoro?', a: 'By the hour. The window looks the same either way.' }, { q: 'You weren\'t there on November tenth, were you?', a: 'No, sir. I was not.', f: ['g_notthere'] }, { q: 'So Mrs. Whitcomb must have better eyes than you do, wouldn\'t you say?', a: 'I couldn\'t say what she has.', f: ['g_sure'], o: ['guess', 'badger'] } ] },
  grant: { oath: 1, ask: [
    { id: 'key', q: 'Mr. Harlow, do you have a key to your uncle\'s shop?', a: 'Sure. I\'m family.', f: ['f_grantkey'] },
    { id: 'code', q: 'Do you have a code for the alarm?', a: 'I don\'t remember the number.', needNot: 'f_code' },
    { id: 'code2', need: ['k_code'], q: 'This letter says that code three is yours. Is that right?', a: 'If that\'s what it says.', f: ['f_code'] },
    { id: 'debt', need: ['k_debt'], q: 'On November thirteenth, you paid back eight thousand dollars. Where did it come from?', a: 'I sold some things.', more: [['you', 'What things?'], ['grant', 'Just… things.']], f: ['f_debt'] },
    { id: 'claim', q: 'Did you fill in your uncle\'s insurance claim?', a: 'I helped him with it.', f: ['f_claim'] },
    { id: 'did', open: 1, q: 'It was you in that doorway, wasn\'t it?', a: 'No. I was home asleep. I feel awful for Eli. We all do.', f: ['g_grantnice'], o: null } ],
  state: [ { q: 'Mr. Harlow, has anybody accused you of anything before today?', a: 'No, sir. Never.' }, { q: 'Where were you on the night of November ninth?', a: 'At home. Asleep.', f: ['g_grantnice'] } ] },
  client: { oath: 1, ask: [
    { id: 'where', q: 'Eli, where were you at two seventeen that morning?', a: 'At home. I couldn\'t sleep, so I was playing chess on my computer.', f: ['f_home'] },
    { id: 'chess', need: ['k_chess'], after: 'where', q: 'Do you recognize this page?', a: 'That\'s my game. I moved at two eleven, two sixteen and two nineteen. I lost.', f: ['f_chess'] },
    { id: 'coin', q: 'How did you get the silver dollar?', a: 'Walter gave it to me, my last day. He wrote on the back.', f: ['f_giftme'] },
    { id: 'past', need: ['k_past'], q: 'Have you ever been in trouble with the law?', a: 'When I was nineteen, I took a jacket from a store. I paid for it, and I did the service. I\'m not proud of it.', f: ['f_told', 'g_past'], like: 1 },
    { id: 'did', q: 'Did you take anything from that shop?', a: 'No. I wouldn\'t do that to Walter.', f: ['f_deny'] } ],
  state: [ { q: 'You were angry with Mr. Harlow, weren\'t you?', a: 'I was. He owed me money. I still liked him.' }, { q: 'You\'ve stolen before, haven\'t you?', a: 'Once. When I was nineteen.', f: ['g_past'] }, { q: 'Anybody could have moved those chess pieces for you, isn\'t that right?', a: 'Nobody else was there.', f: ['g_anyone'], o: ['badger'] }, { q: 'So Mrs. Whitcomb is lying?', a: 'No. She\'s a nice lady. She\'s wrong.', o: ['badger', 'guess'] } ] }
};
export const CLOSE = {
  state: { open: ['Ladies and gentlemen, you took an oath to use your common sense. Please use it.'], g_face: 'A neighbor saw his face.', g_codename: 'The code was his.', g_coin: 'The coin was in his desk.', g_motive: 'He was angry, and he said so.', end: 'Put it together, and there is only one answer.',
    // what he says instead when you have taken a piece away from him
    x_face: 'It was dark, and she was upset. She still knew who it was.', x_code: 'So the name on the list was old. He used that code every working day for two years.', x_coin: 'So Mr. Harlow gave him one coin. That doesn\'t tell you where the others went.' },
  rebut: 'Doubt has to be reasonable. Not just possible. Thank you.',
  start: ['Members of the jury, thank you for listening so carefully.'],
  // the same facts as the record, said the way you would say them to twelve people
  say: {
    f_flash: 'The officer needed a flashlight to walk on that sidewalk. That is how dark it was.', f_lamp: 'The streetlight by the shop had been out for eight days. It was still out that night.', f_thought: 'Mrs. Whitcomb would have sworn that light was on. It was out. She was sure, and she was wrong.', f_dist: 'Stand at her window. The shop door is almost ninety feet away.', f_pill: 'She had just gotten up in the dark to take a sleeping pill.', f_glasses: 'Her glasses for far away were on the dresser, in their case.',
    f_first: 'Listen to what she said that night, before anybody showed her a photograph. "I think it might be the boy who used to work there." I think. Might.', f_kind: 'She likes Eli. She told you he was always kind to her. She isn\'t lying to you. She is mistaken.', f_patch: 'She did see one thing. A round patch, on the chest of that jacket.', f_nopatch: 'Now look at Eli\'s jacket. No patch. No thread. No needle holes. There never was one.', f_hook: 'The shop has four hooks for its patched jackets. Since that night, one of them is empty.', f_leftout: 'The detective knew that jacket was missing. She left it out of her report. Ask yourselves why.',
    f_noprints: 'Police found nine clear fingerprints in that shop. Not one of them is Eli\'s.', f_nocompare: 'Nobody compared those fingerprints with the family\'s. Nobody even looked.', f_oldsheet: 'That list with Eli\'s name on it was printed two years ago.', f_nocheck: 'The alarm company never checked whether that code had changed hands. Nobody asked them to.', f_code: 'On October twentieth, code three stopped being Eli\'s. It belonged to Grant Harlow. That was three weeks before the robbery.', f_knew: 'The detective who held up those photographs already knew which one was Eli.',
    f_two: 'The first photograph she touched wasn\'t Eli. It was number two.', f_again: 'When she touched the wrong one, the detective told her to look again.', f_gap: 'That coin spent a night in the detective\'s car, and nobody signed for it.', f_note: 'Turn that coin over. Somebody wrote on the back. "E.N. Thank you." You don\'t steal a thank you.', f_gave: 'You heard Walter remember it, right there in that chair. He gave Eli that silver dollar himself.', f_giftsaid: 'From the very first day, Eli told them that coin was a gift.',
    f_noother: 'Who else had a key? The police never checked. They already had a name.', f_honest: 'Two years, Eli worked next to all those coins. Nothing ever went missing. Not once.', f_keyback: 'On his last day, Eli put his key right back in Walter\'s hand.', f_owed: 'He said, "You owe me." He was right. Walter owed him six hundred and forty dollars.', f_gold: 'The gold piece they say he took was sold in September. It wasn\'t even there.', f_claim: 'Eli didn\'t fill in that insurance claim. Grant Harlow did.',
    f_view: 'Mr. Okoro stood at that window, at that hour, in that dark. He couldn\'t recognize his own brother.', f_grantkey: 'Grant Harlow has a key to that shop. He told you so himself.', f_debt: 'Three days after the robbery, Grant Harlow paid back eight thousand dollars. He couldn\'t tell you where he got it.', f_home: 'Eli looked at you and told you where he was. He was at home.', f_chess: 'At two sixteen that morning, Eli moved a chess piece on his own computer. One minute later, somebody walked out of that shop.', f_giftme: 'Eli told you where that coin came from. It was a present, from a man he liked.', f_deny: 'He told you he would never do that to Walter. You saw his face when he said it.', f_told: 'Eli told you himself about the mistake he made at nineteen. He didn\'t have to.'
  },
  asks: [
    { id: 'doubt', t: 'If you have a real doubt, the law gives you one answer', say: 'You don\'t have to know who did it. If you have a real doubt that it was Eli, the law gives you one answer. Not guilty.', like: 0, need: -.0 },
    { id: 'who', t: 'Ask who had the code, the key and the money', say: 'Ask yourselves who had the code, the key and the money. It was not Eli Navarro.', wants: 'f_code' },
    { id: 'home', t: 'Send him home', say: 'He has waited four months to hear somebody say it. Please say it. Not guilty.', like: 1 } ]
};
export const LAW = ['Members of the jury, I will now tell you the law. The facts are up to you.', 'The State has charged Eli Navarro with burglary. It must prove three things, and it must prove each one beyond a reasonable doubt.', 'One: somebody went into that shop without permission, to steal. Two: that person was Eli Navarro. Three: what was taken was worth more than seven hundred and fifty dollars.', 'If the State has not proved the first or the second, you must find him not guilty. If it has proved everything except the third, he is guilty only of the smaller charge.', 'He does not have to prove anything. You must all agree. Take all the time you need.'];
// ---- the jury room. What a juror says when a fact is what moves them
export const SAYS = {
  g_face: ['She looked right at him. That counts for something.', 'Why would she say she saw a face if she didn\'t?'], g_ident: ['She said his name. She knows him.'], g_court: ['She pointed right at him.'], g_sure: ['Two years she\'s known him. You know a person after two years.'], g_told: ['She told the officer the same night.'],
  g_code: ['Somebody used that code. Codes don\'t type themselves.'], g_codename: ['It\'s his name on the list. Code three, Eli.'], g_onlycode: ['The alarm man said nobody else could know it.'], g_only3: ['The owner says nobody else had it.'],
  g_coin: ['And the coin just happened to be in his desk?'], g_match: ['Same year as the missing one. That\'s a big coincidence.'], g_souv: ['The detective says they always keep one.'], g_jacket: ['He had the jacket.'], g_lineup: ['She picked him out of six people.'], g_motive: ['He was mad. He said, "You owe me."'],
  g_lawyer: ['He wanted a lawyer pretty fast.'], g_nodoubt: ['The detective had no doubt at all.'], g_exper: ['Everything points the same way.'], g_key: ['No damage to the door. He used to have a key.'], g_door: ['Nobody broke that door.'], g_past: ['He\'s stolen before.'], g_walk: ['She knows how he walks. I\'d know my neighbor\'s walk.'], g_spec: ['What else would he be doing there at two in the morning?'], g_sad: ['That poor man. Forty-one years.'], g_grantnice: ['The nephew was home. He seemed nice.'], g_anyone: ['Anybody could have played that chess game.'], g_notthere: ['Their man wasn\'t there that night. She was.'], g_tan: ['Tan jacket. He had a tan jacket.'], g_careful: ['That young officer knew what he was doing.'],
  f_lamp: ['The light was out. For ten days. That\'s the city\'s own paper.', 'You can\'t see a face without light.'], f_thought: ['She was sure the light was on, and it wasn\'t. So what else was she sure about?'], f_dist: ['Ninety feet. That\'s farther than you think.'], f_pill: ['She\'d just gotten up for a sleeping pill.'], f_glasses: ['Her good glasses were across the room.'], f_first: ['"I think it might be." That\'s what she said first. That isn\'t certain.'], f_kind: ['She likes the boy. She didn\'t want it to be him.'],
  f_patch: ['She saw a patch. She described it.'], f_nopatch: ['His jacket doesn\'t have a patch. It never did.'], f_hook: ['So where\'s the fourth jacket?'], f_leftout: ['The detective knew about that jacket and left it out.'], f_noprints: ['Nine good prints, and none of them his.'], f_nocompare: ['They never checked the family\'s prints. Why not?'], f_oldsheet: ['That list was two years old.'], f_nocheck: ['Nobody even asked if the code had changed.'],
  f_code: ['It wasn\'t his code anymore. It was the nephew\'s.', 'October twentieth. It\'s right there in the letter.'], f_knew: ['She shouldn\'t have run that photo test herself.'], f_two: ['She picked the wrong man first.'], f_again: ['"Look again." I\'d look again too, if a detective told me to.'], f_gap: ['One night in a car. I don\'t love that.'], f_note: ['His initials are on the back. It\'s a thank-you.'], f_gave: ['The old man gave it to him. You saw his face when he remembered.'],
  f_noother: ['They had a name by breakfast, and they stopped.'], f_honest: ['Two years, and not one coin missing.'], f_keyback: ['He gave the key back.'], f_owed: ['He was owed that money. I\'d be mad too.'], f_gold: ['The gold one was already sold. So what did they even take?'], f_claim: ['The nephew wrote the claim.'], f_view: ['Their man couldn\'t recognize his own brother from up there.'], f_grantkey: ['The nephew had a key the whole time.'], f_debt: ['Eight thousand dollars, three days later. "Just things."'],
  f_home: ['He looked at us and said he was home.'], f_chess: ['He made a move at two sixteen. You can\'t be in two places.'], f_giftme: ['He said it was a gift from the start.'], f_deny: ['I believed him.'], f_told: ['He told us about it himself. He didn\'t have to.'], f_giftsaid: ['He told the detective it was a gift.'], f_flash: ['Even the officer needed a flashlight.']
};
export const SPECIAL = {
  j1: { f_pill: 'I hand out those pills every night. For a while after, people tell me all kinds of things they\'re sure of.', f_glasses: 'I\'ve seen people miss a chair without their glasses, never mind a face.' },
  j2: { f_lamp: 'I drive that street. With that lamp out, you see a coat. That\'s all you see.', f_dist: 'Ninety feet at night? I can\'t tell who\'s waiting at my own bus stop.' },
  j3: { f_code: 'The dates are simple. Seventeenth, he leaves. Twentieth, the code goes to Grant. The tenth comes after both.', f_gold: 'Take out the gold piece and it\'s about five hundred dollars. The number was wrong.' },
  j4: { f_lamp: 'I\'ve changed that exact kind of lamp. When it\'s dead, that doorway is a hole.', f_view: 'I believe the investigator. I\'ve stood on that street in the dark with a ladder.' },
  j5: { f_dist: 'From that far away, a face is about as big as a grain of rice. I measured, for a class.', f_two: 'She touched number two first. She didn\'t know the face. She knew the jacket.' },
  j6: { g_sad: 'I know how he felt walking in there. I do.', f_gave: 'I wanted it to be him. I did. But the owner gave him that coin.' },
  j7: { f_first: '"Might be." "The boy who used to work there." She was guessing out loud.', f_thought: 'She wasn\'t lying. She remembered it the way it usually looks.' },
  j8: { f_hook: 'Four hooks, three jackets. If I came up one short, I wouldn\'t go home until I found it.', f_leftout: 'You don\'t leave a missing item off the report. That\'s day one.' },
  j9: { f_kind: 'Did you hear her voice when she talked about the groceries? She was hoping someone would tell her she was wrong.', f_debt: 'He said "things" twice. When a student does that, he didn\'t practice.' },
  j10: { f_nocheck: 'Nobody checked the list. That\'s the bug.', f_chess: 'Those times come from the website, not from him.' },
  j11: { f_claim: 'I read claims for a living. The person who fills one in for somebody else is the one I call back.', f_gold: 'You can\'t claim a coin you already sold.' },
  j12: { f_note: 'Collectors write on the holder when it\'s a gift. I do it myself.', f_grantkey: 'I cut keys. Half the time it\'s family.' },
  j13: { f_glasses: 'If she needs glasses for distance, ninety feet in the dark is just shapes.', f_thought: 'People fill in what they can\'t see. I watch it happen every day.' },
  j14: { f_knew: 'I ran those for years. You never let the detective on the case do it. Never.', f_noother: 'First thing I\'d have asked is who has keys. First thing.' },
  j15: { f_lamp: 'I can\'t read a house number with the light out, and those are this big.', f_chess: 'I\'ve stayed up playing games at two in the morning. That\'s the most normal thing I heard all day.' },
  j16: { f_owed: 'Man works, man gets paid. He had a right to say it.', f_told: 'He stood up and said it plain. I respect that.' }
};
export const ROOM = { start: ['Okay. Let\'s go around the table before we vote.', 'Does anybody want to start?'], vote: 'Let\'s vote. Hands up for not guilty.', split: 'We don\'t agree yet. Let\'s keep going.', turn: ['I hadn\'t thought about it that way.', 'Okay. That changes it for me.', 'I can\'t get past that.', 'You\'re right. I\'m not sure anymore.'], turnG: ['I guess I have to agree.', 'I can\'t explain that away.'], hold: 'I\'m sorry. I can\'t change my vote.', done: 'Then we\'re all agreed.', hung: 'We\'re stuck. We have to tell the judge.', value: 'He did it, but the number is wrong. It wasn\'t worth that much.' };
export const VERDICT = { ng: 'We, the jury, find the defendant, Eli Navarro, not guilty.', g: 'We, the jury, find the defendant, Eli Navarro, guilty of burglary.', lesser: 'We, the jury, find the defendant, Eli Navarro, not guilty of burglary, and guilty of the smaller charge of theft.', hung: 'Your Honor, we are not able to agree.' };
export const AFTER = {
  ng: [['client', 'Is it over? Can I just… go home?'], ['partner', 'You can go home, Eli.']], g: [['client', 'I didn\'t do it. I didn\'t.'], ['partner', 'We\'ll appeal. We\'re not finished.']], lesser: [['client', 'So I\'m not going to prison. But they still think it was me.'], ['partner', 'It\'s better than it could have been. It isn\'t the truth, though.']], hung: [['client', 'So nobody knows?'], ['partner', 'They couldn\'t agree. The State has to decide whether to try again.']], deal: [['client', 'I said I did it. In front of Walter.'], ['partner', 'You\'re not going to jail. Go home, Eli.']], tossed: [['client', 'Wait. The judge ended it?'], ['partner', 'She said they never proved it was you. It\'s over.']]
};
export const ENVELOPE = ['On October 20, Walter gave alarm code 3 to his nephew, Grant.', 'Grant owed $8,000. At 2:14 in the morning on November 10, he let himself in with his key, took a shop jacket off the hook and put it on.', 'He took the tray. He turned the alarm back on before he left, out of habit.', 'Mrs. Whitcomb saw a shop jacket on a tall young man in the dark. For two years, that had always been Eli.', 'Three days later, Grant used the tray to pay his debt. He said it was worth nine thousand dollars. It was worth about five hundred.', 'And Eli was at home, losing a chess game to somebody in Portugal.'];
export const WORDS = { 'reasonable doubt': 'A real doubt, based on reason, after thinking about all of it. The State has to get past it.', objection: 'A lawyer stands up and says the question breaks a rule. The judge decides.', sustained: 'The judge agrees with the objection.', overruled: 'The judge doesn\'t agree. The question stands.', exhibit: 'A thing or a paper shown to the jury as evidence.', 'direct examination': 'Questions to your own witness. You may not put the answer in their mouth.', 'cross-examination': 'Questions to the other side\'s witness. Here you may lead.', 'the record': 'Every word the court reporter types. You can only argue from what is in it.', 'opening statement': 'A preview of the case. It is not evidence.', 'closing argument': 'Your last talk to the jury, about what was proved and what was not.', verdict: 'What the jury decides. All twelve must agree.', 'hung jury': 'A jury that can\'t agree. Nobody wins, and there can be a new trial.' };
// ---- what the court itself says
export const CALL = { pruitt: 'The State calls Officer Dale Pruitt.', dolores: 'The State calls Mrs. Dolores Whitcomb.', farrow: 'The State calls Neil Farrow.', voss: 'The State calls Detective Carol Voss.', walter: 'The State calls Walter Harlow.', okoro: 'The defense calls Sam Okoro.', grant: 'The defense calls Grant Harlow.', client: 'The defense calls Eli Navarro.' };
export const T = {
  walk: [['partner', 'I think I\'m going to walk home and look at my notes. See you at the courthouse in the morning.'], ['partner', 'There you are. Did you sleep? Me neither.'], ['partner', 'Remember how this works. The State has to prove it. We don\'t have to prove anything.'], ['partner', 'Eli is waiting inside, right by the courtroom doors.']],
  guard: [['guard', 'Good morning. Walk through for me, please.'], ['guard', 'You\'re all set. Courtroom one, straight ahead.']], door: [['partner', 'Our table is on the left. Yours is the empty chair.']], sat: [['partner', 'Here we go.']],
  rise: ['bailiff', 'All rise. The Harlan County Court is in session. The Honorable Marian Ellery presiding.'], begin: [['judge', 'Good morning. Please be seated.'], ['judge', 'This is the State versus Eli Navarro. The charge is burglary.']],
  panel: [['judge', 'Sixteen people came in this morning. We need twelve. Defense, you may ask them a few questions.'], ['partner', 'Pick three questions. Listen to how they answer. After that, each side sends two people home.']],
  send: ['judge', 'Counsel, is there anyone you would like to excuse?'], cause: [['you', 'Your Honor, Mr. Jensen told us he would hold it against Eli if he stays silent. We ask that he be excused.'], ['judge', 'Mr. Jensen, thank you for being honest with us. You may go home.']], sent: ['judge', 'Thank you for your time. You may go home.'], stateSend: ['prosecutor', 'The State would like to excuse these people, Your Honor.'],
  twelve: ['judge', 'Then we have our twelve. Please raise your right hands.'], juryOath: ['clerk', 'Do you promise to listen to all of the evidence, and to decide this case fairly?'], ido: 'I do.',
  openState: ['judge', 'Mr. Pell, your opening statement.'], openYou: ['judge', 'Thank you. Defense?'], oath: ['clerk', 'Do you swear to tell the truth, the whole truth, and nothing but the truth?'], sit: ['judge', 'Please be seated.'], pass: ['prosecutor', 'Nothing further.'], yours: ['judge', 'Your witness, counsel.'], done: ['you', 'No more questions, Your Honor.'], none: ['you', 'No questions, Your Honor.'], down: ['judge', 'Thank you. You may step down.'],
  break_: [['judge', 'We will take a short break.'], ['partner', 'We have a few minutes. The exhibits are on the table, and I have the file right here.']], back: ['judge', 'Please be seated. Mr. Pell, call your next witness.'], first: ['judge', 'Mr. Pell, call your first witness.'], next: ['judge', 'Mr. Pell?'],
  rests: ['prosecutor', 'Your Honor, the State rests.'], motionAsk: ['partner', 'We can ask the judge to end it right here. She only will if they never proved it was Eli.'], motion: ['you', 'Your Honor, the State has not proved who was in that shop. We ask you to end this case now.'], motionNo: ['judge', 'There is enough here for a jury to decide. We will go on.'], motionYes: [['judge', 'I have listened carefully. The State\'s own witnesses have taken this case apart.'], ['judge', 'No fair jury could be sure of this. The case is dismissed. Mr. Navarro, you are free to go.']],
  yourCase: ['judge', 'Does the defense have any witnesses?'], defRests: ['you', 'Your Honor, the defense rests.'], stateAsk: ['judge', 'Mr. Pell, any questions?'],
  eli: { ask: ['client', 'Should I go up there?'], opts: [{ id: 'want', t: 'It\'s your choice. What do you want to do?', trust: 1 }, { id: 'yes', t: 'I think they should hear it from you' }, { id: 'no', t: 'You don\'t have to say a word' }], go: ['client', 'I want them to hear it from me.'], stay: ['client', 'Okay. I\'ll stay right here.'], scared: ['client', 'I don\'t think I can. I\'d mess it up. I\'m sorry.'], insist: ['client', 'I know what you said. But I have to tell them. I didn\'t do it.'] },
  closeState: ['judge', 'Mr. Pell, your closing argument.'], closeYou: ['judge', 'Defense, your closing argument.'], thanks: ['judge', 'Thank you, both of you.'], out: ['bailiff', 'This way, please.'],
  wait: [['client', 'What are they doing in there?'], ['partner', 'Talking about what you showed them. Every word of it.'], ['bailiff', 'Counselor. They\'re coming back.']], back2: ['bailiff', 'All rise.'], read: [['judge', 'Please be seated. The jury has finished. Will the clerk please read it for us?']],
  free: ['judge', 'Mr. Navarro, you are free to go. Members of the jury, thank you.'], guilty: ['judge', 'Mr. Navarro will be back in thirty days for sentencing. Members of the jury, thank you.'], small: ['judge', 'On the smaller charge, there will be no jail today. Members of the jury, thank you.'], mis: ['judge', 'Then this trial ends without a verdict. The State will decide whether to try again. Thank you, all of you.'],
  room: ['partner', 'You never get to see what happens in that room. Just this once, you can.'], seal: ['partner', 'This is the one thing nobody in that courtroom knew. You don\'t have to open it.'], deal: ['judge', 'Mr. Navarro, the court accepts your plea. One year of probation. You may go home.']
};
export const YOUOBJ = { hearsay: 'Objection. Hearsay.', leading: 'Objection. Leading.', guess: 'Objection. That\'s a guess.', relevant: 'Objection. That\'s not relevant.', jury: 'Objection. That\'s for the jury.', rights: 'Objection. That\'s his right.', badger: 'Objection. Arguing with the witness.' };
export const RULE = { trap: 'What the defendant himself said can come in, counsel. Overruled.', many: 'Overruled. Choose these more carefully, counsel.', no: 'Overruled. You may answer.', ground: 'Not on that ground. Overruled.', late: 'Sustained. The jury will disregard that answer.', lawyer: 'Sustained. Asking for a lawyer is a right. It is never evidence. The jury will disregard the question.', hearsay: 'Sustained. We can hear that from the person who said it.', leading: 'Sustained. Ask it another way, Mr. Pell.', jury: 'Sustained. That is for these twelve people to decide.', yes: 'Sustained.', you: 'Sustained. Move on, counsel.' };
// what Ines whispers when you ask her. The first one that fits is used.
export const HINT = {
  pruitt: [[s => s.know.k_lamp && !s.rec.f_lamp, 'Show him the city\'s paper about the lamp. He was standing right there.'], [s => s.know.k_first && s.rec.g_told && !s.rec.f_first, 'He wrote down her exact words that night. Have him read them.'], [s => s.know.k_hook && !s.rec.f_hook, 'You saw the empty hook. His photograph will show it too.'], [s => !s.rec.f_noprints, 'Ask about the fingerprints.'], [s => s.know.k_first && !s.rec.f_first && !s.asked['pruitt:words'], 'He can\'t tell them what she said that night. She has to. Save it for her.'], [s => 1, 'I think we have what we need from him.']],
  dolores: [[s => !s.asked['dolores:kind'], 'Be kind to her. She isn\'t lying. She\'s wrong, and that\'s different.'], [s => s.know.k_lamp && !s.commit['dolores:light'] && !s.rec.f_thought, 'Ask her if the light was on. Let her answer first. Then show her the paper.'], [s => s.know.k_lamp && !s.rec.f_thought, 'Now show her the paper about the lamp.'], [s => s.know.k_first && !s.commit['dolores:sure'] && !s.rec.f_first, 'Let her say she\'s certain. Then read her what she said that night.'], [s => !s.rec.f_glasses, 'Ask about her glasses.'], [s => s.know.k_first && !s.rec.f_patch, 'Ask her what was on the jacket.'], [s => 1, 'That\'s enough. Any more and the jury will feel sorry for her.']],
  farrow: [[s => !s.know.k_change, 'Ask him if a code can be given to somebody else.'], [s => s.know.k_code && !s.rec.f_code, 'The letter. Show him the letter.'], [s => !s.rec.f_oldsheet, 'Ask when that list was printed.'], [s => 1, 'Don\'t ask him who else could know the code. We won\'t like the answer.']],
  voss: [[s => !s.rec.f_nopatch && s.know.k_patch, 'Have her hold up the jacket.'], [s => !s.rec.f_note && s.know.k_note, 'Ask her to turn the coin over.'], [s => !s.know.k_patch || !s.know.k_note, 'I wish we had looked closer at the exhibits.'], [s => !s.rec.f_noother, 'Ask who else had a key.'], [s => 1, 'Never ask her why. She has a good answer ready.']],
  walter: [[s => s.know.k_note && !s.rec.f_gave, 'Show him the back of the coin. It\'s his own writing.'], [s => s.know.k_code && !s.rec.f_code, 'He asked for that code to be changed. Ask him who it went to.'], [s => s.know.k_gold && !s.rec.f_gold, 'The gold piece. It\'s in his own sales book.'], [s => !s.rec.f_honest, 'He liked Eli. Start there.'], [s => 1, 'Leave him with his good memories of Eli.']],
  okoro: [[s => 1, 'He\'s our witness, so don\'t put words in his mouth. Just ask what he saw.']], grant: [[s => s.know.k_debt && !s.rec.f_debt, 'Ask about the eight thousand dollars.'], [s => 1, 'Don\'t accuse him. Let the jury get there by themselves.']], client: [[s => s.know.k_past && !s.rec.f_told, 'Ask about the shoplifting yourself, before Mr. Pell does.'], [s => 1, 'Short questions. Let him talk to them.']],
  objection: 'Sit still and listen. If a question breaks a rule, stand up before the answer.'
};
