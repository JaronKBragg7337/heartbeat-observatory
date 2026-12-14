// Game data: recipes, equipment catalog, layout slots, roles, names. Units: metres, seconds.
export const VERSION = 1;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const weekday = day => WEEKDAYS[(day - 1) % 7];
export const DAY_START = 7 * 60, DAY_END = 21 * 60, LAST_ORDER = 20 * 60; // game minutes
export const MIN_PER_SEC = 2; // 1 real second = 2 game minutes (a 14h day is 7 real minutes)

export const SUPPLIES = {
  beans: { name: 'Coffee & Tea', unit: 1.2, crate: 14, color: '#6b4226' },
  dairy: { name: 'Dairy & Eggs', unit: 1.3, crate: 14, color: '#e9e2cf' },
  meat: { name: 'Meat & Chicken', unit: 2.2, crate: 12, color: '#b24a3a' },
  produce: { name: 'Fresh Produce', unit: 1.0, crate: 16, color: '#5f8f3e' },
  flour: { name: 'Flour & Bakery', unit: 0.9, crate: 16, color: '#d8c08a' },
};

// kind = which equipment makes it. cook = seconds at speed 1.0. window forgiveness lives on the equipment.
export const RECIPES = { // 12/13 (Jaron): menu prices raised ~25% ("what customers pay should be a bit more")
  drip:    { name: 'Drip Coffee',    kind: 'coffee',  cook: 5,  price: 5,  sup: { beans: 1 },            cat: 'drink', hot: true,  need: null },
  tea:     { name: 'Pot of Tea',     kind: 'coffee',  cook: 4,  price: 5,  sup: { beans: 1 },            cat: 'drink', hot: true,  need: null },
  latte:   { name: 'Latte',          kind: 'coffee',  cook: 8,  price: 7.5,  sup: { beans: 1, dairy: 1 },  cat: 'drink', hot: true,  need: 'espresso' },
  shake:   { name: 'Milkshake',      kind: 'blender', cook: 8,  price: 9,  sup: { dairy: 1 },            cat: 'drink', hot: false, need: null },
  smoothie:{ name: 'Berry Smoothie', kind: 'blender', cook: 7,  price: 9,  sup: { produce: 1 },          cat: 'drink', hot: false, need: null },
  fries:   { name: 'Fries',          kind: 'fryer',   cook: 8,  price: 6,  sup: { produce: 1 },          cat: 'food' },
  chicken: { name: 'Fried Chicken',  kind: 'fryer',   cook: 13, price: 14,  sup: { meat: 1 },             cat: 'food' },
  burger:  { name: 'Burger',         kind: 'grill',   cook: 12, price: 14,  sup: { meat: 1, flour: 1 },   cat: 'food' },
  pancakes:{ name: 'Pancake Stack',  kind: 'grill',   cook: 9, price: 11,  sup: { flour: 1, dairy: 1 },  cat: 'food', morning: true },
  soup:    { name: 'Tomato Soup',    kind: 'stove',   cook: 10, price: 10,  sup: { produce: 1 },          cat: 'food' },
  pasta:   { name: 'Pasta Bowl',     kind: 'stove',   cook: 12, price: 15, sup: { flour: 1, dairy: 1 },  cat: 'food' },
  muffin:  { name: 'Berry Muffin',   kind: 'oven',    cook: 10, price: 6,  sup: { flour: 1 },            cat: 'food', morning: true },
  cake:    { name: 'Cake Slice',     kind: 'oven',    cook: 13, price: 10,  sup: { flour: 1, dairy: 1 },  cat: 'food' },
  pizza:   { name: 'Pizza',          kind: 'oven',    cook: 15, price: 19, sup: { flour: 1, meat: 1 },   cat: 'food' },
};

// Equipment catalog. speed = cook time multiplier (lower = faster); cap = items at once; wear = wear gained per use (lower = sturdier);
// forgive = extra seconds-ish window before burning (fraction of cook time); quality = tip bonus.
export const EQUIP = {
  fryer_basic: { kind: 'fryer', name: 'Countertop Fryer', price: 0, speed: 1.0, cap: 1, wear: 0.09, forgive: 0.30, quality: 0, perk: 'Cheap and cheerful. One basket, gets greasy fast.' },
  fryer_twin:  { kind: 'fryer', name: 'Twin-Basket Fryer', price: 380, speed: 0.95, cap: 2, wear: 0.07, forgive: 0.35, quality: 0.02, perk: 'Two baskets at once.' },
  fryer_pro:   { kind: 'fryer', name: 'Pressure Fryer', price: 1100, speed: 0.7, cap: 3, wear: 0.045, forgive: 0.5, quality: 0.05, perk: 'Fast, crisp, three baskets, rarely fouls.' },
  grill_flat:  { kind: 'grill', name: 'Flat Griddle', price: 0, speed: 1.0, cap: 2, wear: 0.08, forgive: 0.28, quality: 0, perk: 'Pancakes and patties, two at a time.' },
  grill_char:  { kind: 'grill', name: 'Char Grill', price: 650, speed: 0.85, cap: 3, wear: 0.06, forgive: 0.35, quality: 0.04, perk: 'Smoky flavour. Three at once.' },
  grill_pro:   { kind: 'grill', name: 'Double Plancha', price: 1500, speed: 0.68, cap: 4, wear: 0.04, forgive: 0.5, quality: 0.06, perk: 'Four patties, fast, hard to burn.' },
  stove_2:     { kind: 'stove', name: 'Two-Burner Range', price: 320, speed: 1.0, cap: 2, wear: 0.06, forgive: 0.4, quality: 0, perk: 'Unlocks soup and pasta.' },
  stove_6:     { kind: 'stove', name: 'Six-Burner Range', price: 1000, speed: 0.8, cap: 4, wear: 0.04, forgive: 0.5, quality: 0.04, perk: 'Four pots, faster boil.' },
  oven_conv:   { kind: 'oven', name: 'Convection Oven', price: 480, speed: 1.0, cap: 2, wear: 0.05, forgive: 0.4, quality: 0.02, perk: 'Muffins, cake, pizza.' },
  oven_deck:   { kind: 'oven', name: 'Deck Oven', price: 1400, speed: 0.75, cap: 4, wear: 0.03, forgive: 0.55, quality: 0.06, perk: 'Four trays, even heat, very reliable.' },
  coffee_drip: { kind: 'coffee', name: 'Drip Brewer', price: 0, speed: 1.0, cap: 2, wear: 0.05, forgive: 0.6, quality: 0, perk: 'Coffee and tea.' },
  coffee_esp:  { kind: 'coffee', name: 'Espresso Machine', price: 520, speed: 0.85, cap: 2, wear: 0.05, forgive: 0.5, quality: 0.05, espresso: true, perk: 'Unlocks lattes. Tippers love it.' },
  coffee_dual: { kind: 'coffee', name: 'Dual-Group Espresso', price: 1400, speed: 0.65, cap: 4, wear: 0.03, forgive: 0.6, quality: 0.08, espresso: true, perk: 'Four cups, very quick, rarely jams.' },
  blender_basic:{ kind: 'blender', name: 'Counter Blender', price: 260, speed: 1.0, cap: 1, wear: 0.07, forgive: 0.5, quality: 0, perk: 'Shakes and smoothies.' },
  blender_pro: { kind: 'blender', name: 'Commercial Blender', price: 720, speed: 0.72, cap: 2, wear: 0.04, forgive: 0.6, quality: 0.04, perk: 'Two jugs, much faster.' },
  prep_basic:  { kind: 'prep', name: 'Prep Station', price: 0, speed: 1.0, cap: 0, wear: 0, perk: 'Chop and portion ingredients (prepped food cooks faster).' },
  prep_pro:    { kind: 'prep', name: 'Steel Prep Table', price: 420, speed: 0.6, cap: 0, wear: 0, perk: 'Prep twice as quickly, holds more.' },
  reg_drawer:  { kind: 'register', name: 'Cash Drawer', price: 0, speed: 1.0, perk: 'Old but honest.' },
  reg_pos:     { kind: 'register', name: 'POS Terminal', price: 320, speed: 0.7, perk: 'Takes orders 30% faster.' },
  reg_kiosk:   { kind: 'register', name: 'Order Kiosk', price: 950, speed: 0.55, kiosk: true, perk: 'Customers can order themselves, no cashier needed.' },
  sink_basic:  { kind: 'sink', name: 'Double Sink', price: 0, speed: 1.0, perk: 'Wash by hand.' },
  sink_dw:     { kind: 'sink', name: 'Dishwasher', price: 720, speed: 0.4, perk: 'Washes plates 2.5x faster.' },
  can_small:   { kind: 'can', name: 'Small Bin', price: 0, cap: 8, perk: 'Holds 8 bags of trash.' },
  can_big:     { kind: 'can', name: 'Steel Bin', price: 70, cap: 16, perk: 'Holds 16.' },
  can_press:   { kind: 'can', name: 'Compactor Bin', price: 420, cap: 40, perk: 'Holds 40. Empty it half as often.' },
  table_2:     { kind: 'table', name: 'Two-Top Table', price: 0, seats: 2, comfort: 0, perk: 'Seats 2.' },
  table_4:     { kind: 'table', name: 'Four-Top Table', price: 130, seats: 4, comfort: 0, perk: 'Seats 4.' },
  table_round: { kind: 'table', name: 'Round Oak Table', price: 260, seats: 4, comfort: 0.05, perk: 'Seats 4. Customers tip a little more.' },
  table_vip:   { kind: 'table', name: 'VIP Booth', price: 600, seats: 3, comfort: 0.1, vip: true, perk: 'Plush seating for VIP guests.' },
  chair_wood:  { kind: 'chair', name: 'Plain Wood Chairs', price: 0, comfort: 0, perk: 'Hard but fine.' },
  chair_pad:   { kind: 'chair', name: 'Padded Chairs', price: 340, comfort: 0.1, perk: 'Customers stay patient longer.' },
  counter_basic:{ kind: 'counter', name: 'Pine Counter', price: 0, trays: 4, perk: 'Holds 4 orders.' },
  counter_marble:{ kind: 'counter', name: 'Marble Counter', price: 520, trays: 6, comfort: 0.05, perk: 'Holds 6 orders, looks rich.' },
  decor_plant: { kind: 'decor', name: 'Potted Plant', price: 45, amb: 0.03, perk: 'A little life. Slightly happier guests.' },
  decor_board: { kind: 'decor', name: "Today's Board", price: 60, amb: 0.03, perk: 'Chalkboard sign.' },
  decor_clock: { kind: 'decor', name: 'Wall Clock', price: 35, amb: 0.02, perk: 'Keeps time.' },
  decor_lamp:  { kind: 'decor', name: 'Pendant Lamp', price: 90, amb: 0.04, perk: 'Warm light over the tables.' },
  decor_sofa:  { kind: 'decor', name: 'Lounge Chair', price: 150, amb: 0.04, perk: 'Cosy corner.' },
};
export const APPLIANCE_KINDS = ['fryer', 'grill', 'stove', 'oven', 'coffee', 'blender', 'prep'];
export const SHOP_TABS = [
  ['cook', 'Cooking', ['fryer', 'grill', 'stove', 'oven']],
  ['drink', 'Drinks & Prep', ['coffee', 'blender', 'prep']],
  ['front', 'Front of House', ['register', 'counter', 'sink', 'can']],
  ['dine', 'Dining', ['table', 'chair']],
  ['decor', 'Decor', ['decor']],
];

// Layout (metres). Interior z from -5 (back wall) to 3.5 (front wall). Camera looks toward -z.
// 12/13 fix pass 2 (Jaron: "the place almost seems like it should be slightly wider so it doesn't happen but that means the expansions get a boost too"):
// every x in the layout is stretched by SX (the room, the appliance row, tables, bins, decor and all lot expansions grow together, so each upgrade is still
// a step up), the gap in the counter is wider than a straight stretch (1.8 m instead of 1.3 m), and the counter line moved 0.3 m toward the guests so the
// kitchen aisle behind it is 1.3 m deep instead of 1.0 m. People can now pass each other in both places.
export const SX = 1.15;
const X = v => Math.round(v * SX * 100) / 100;
export const LAYOUT = {
  backZ: -5, frontZ: 3.5, counterZ: -1.9, aisleZ: -3.3, doorX: 0.6,
  halfW: lvl => (lvl >= 1 ? 9.8 : 6.3),
  apps: [ // appliance slots along the back wall (face +z), [x, minLot]
    [-4.0, 0], [-2.8, 0], [-1.6, 0], [-0.4, 0], [0.8, 0], [2.0, 0], [3.2, 0], [-7.3, 1], [-6.1, 1], [5.9, 1], [7.1, 1],
  ].map(([x, l]) => [X(x), l]),
  regX: X(2.5), queueX: X(2.5), gap: [-0.5, 1.3],
  trayX: [-3.6, -2.7, -1.8, -0.9, -5.4, -4.5].map(X),
  sinkX: X(4.6), pantryX: X(-5.0),
  tables: [ // [x, z, minLot, vip]
    // Keep the z=3.0 walking lane open between the front tables and the wall, even with both corner bins.
    // The counter row sits farther back to leave room for the chairs between the two rows.
    [-4.3, 0.1, 0], [-2.2, 0.1, 0], [-4.3, 2.3, 0], [-2.2, 2.3, 0], [4.0, 0.1, 0], [4.0, 2.3, 0],
    [-6.8, 0.1, 1], [-6.8, 2.3, 1], [7.0, 0.3, 2, true], [7.0, 2.3, 2, true],
  ].map(([x, z, l, v]) => v ? [X(x), z, l, v] : [X(x), z, l]),
  cans: [[4.7, -1.15, 0], [-5.2, 1.45, 0], [5.2, 1.45, 0], [-8.2, 1.45, 1]].map(([x, z, l]) => [X(x), z, l]),
  decor: [[-5.2, -1.2, 0], [5.3, -1.0, 0], [-0.9, 3.0, 0], [-8.2, -1.2, 1], [3.0, 3.1, 0], [8.1, -1.2, 2]].map(([x, z, l]) => [X(x), z, l]),
  hostStand: [-0.6, 2.3], extinguisher: [X(3.9), -3.4], windowZ: -3.3,
  vipX: X(7.0), // centre of the VIP lounge (carpet, posts, booths)
};
export const LOTS = [
  { name: 'Corner Cafe', cost: 0, text: 'Your first little shop.' },
  { name: 'Bigger Shop', cost: 900, text: 'Knock out the side walls. More tables, more cooking slots, a manager can be hired.' },
  { name: 'VIP Lounge', cost: 1800, text: 'Opens the velvet lounge. VIP guests pay more and expect more. Needs a host to seat them.' },
  { name: 'Drive-Thru Window', cost: 3200, text: 'A window on the side lane with its own line of cars.' },
];

export const ROLES = {
  cashier: { name: 'Cashier', wage: 26, tip: 'Takes orders at the register.' },
  cook: { name: 'Cook', wage: 34, tip: 'Fryer, grill, stove and oven. Scrapes and fixes equipment when idle.' },
  barista: { name: 'Barista', wage: 30, tip: 'Coffee, tea, shakes and smoothies.' },
  server: { name: 'Server / Runner', wage: 24, tip: 'Carries trays to tables.' },
  busser: { name: 'Busser', wage: 21, tip: 'Clears and wipes tables, empties bins, mops spills.' },
  dish: { name: 'Dishwasher', wage: 21, tip: 'Washes dirty dishes.' },
  stocker: { name: 'Stocker / Prep', wage: 26, tip: 'Unpacks deliveries and preps ingredients.' },
  host: { name: 'Host / Greeter', wage: 23, tip: 'Greets and seats guests, especially VIPs.', lot: 0 },
  manager: { name: 'Manager', wage: 70, tip: 'Covers any gap, speeds everyone up, orders supplies. Needs the Bigger Shop.', lot: 1 },
  window: { name: 'Window Attendant', wage: 27, tip: 'Runs the drive-thru window.', lot: 3 },
};
// 12/13 (Jaron: "what we pay people might be what's too high"): every base wage x0.75. Old saves get the same cut ONCE on their hired workers (save flag wageV).
export const WAGE_K = 0.75, WAGE_V = 2;
for (const k of Object.keys(ROLES)) ROLES[k].wage = Math.round(ROLES[k].wage * WAGE_K);
export const ROLE_COLORS = { cashier: '#3f7fb5', cook: '#c64b3c', barista: '#7a5a3a', server: '#3f8f6a', busser: '#8c6bb0', dish: '#4f98a3', stocker: '#c58b2d', host: '#222a3a', manager: '#2d2d2d', window: '#d06a2a' };
export const TRAITS = {
  quick: { name: 'Quick', speed: 1.25, mess: 1.5, text: 'Fast hands, a few slips.' },
  careful: { name: 'Careful', speed: 0.9, mess: 0.4, text: 'Slower, rarely makes mistakes.' },
  chatty: { name: 'Chatty', speed: 0.95, mess: 1, text: 'Guests stay happy waiting.', cheer: 0.1 },
  steady: { name: 'Steady', speed: 1.0, mess: 0.8, text: 'No surprises.' },
  lazy: { name: 'Laid-back', speed: 0.8, mess: 1, text: 'Takes extra breaks.' },
  keen: { name: 'Keen', speed: 1.1, mess: 1, text: 'Learns quickly.', learn: 1.6 },
};
export const FIRST = ['Maya', 'Leo', 'Priya', 'Sam', 'Dani', 'Omar', 'Hana', 'Theo', 'Rosa', 'Kai', 'Ines', 'Marcus', 'June', 'Felix', 'Nia', 'Owen', 'Talia', 'Gus', 'Mina', 'Jonah', 'Lucia', 'Dev', 'Cleo', 'Abel', 'Noor', 'Ravi', 'Elsa', 'Mateo', 'Yuki', 'Zara', 'Tobias', 'Amara', 'Silas', 'Wren', 'Isaac', 'Paloma', 'Hugo', 'Leila', 'Ben', 'Tessa'];
export const LAST = ['Okafor', 'Lindqvist', 'Reyes', 'Park', 'Marsh', 'Doyle', 'Ahmed', 'Novak', 'Brandt', 'Silva', 'Haddad', 'Quinn', 'Tran', 'Bell', 'Moreau', 'Ito'];

export const REGULARS = [
  { name: 'Mrs. Alvarez', sex: 'f', skin: 'middleage_caucasian_female', hair: 'bob02', hairTint: 'grey', top: 'female_elegantsuit01', usual: 'tea', when: 'am', line: 'Pot of tea, like always.' },
  { name: 'Big Dan', sex: 'm', skin: 'middleage_caucasian_male', hair: 'short04', hairTint: 'brown', top: 'male_casualsuit01', usual: 'burger', when: 'noon', line: 'The usual burger, thanks.' },
  { name: 'Professor Wu', sex: 'm', skin: 'old_caucasian_male', hair: 'short04', hairTint: 'grey', top: 'male_elegantsuit01', usual: 'drip', when: 'am', line: 'Black coffee. Strong.' },
  { name: 'Zoe', sex: 'f', skin: 'young_asian_female', hair: 'ponytail01', hairTint: 'black', top: 'female_sportsuit01', topTint: '#d4a13a', usual: 'smoothie', when: 'noon', line: 'Berry smoothie, please!' },
  { name: 'Marcus', sex: 'm', skin: 'young_african_male', hair: 'afro01', hairTint: 'black', top: 'male_casualsuit03', usual: 'fries', when: 'pm', line: 'Fries. Obviously.' },
  { name: 'Nana Pearl', sex: 'f', skin: 'old_caucasian_female', hair: 'bob02', hairTint: 'grey', top: 'female_elegantsuit01', usual: 'cake', when: 'pm', line: 'A slice of cake, dear.' },
  { name: 'Jess', sex: 'f', skin: 'young_african_female', hair: 'braid01', hairTint: 'black', top: 'female_sportsuit01', topTint: '#c0564a', usual: 'latte', when: 'am', line: 'Latte, extra hot.' },
  { name: 'Tomas', sex: 'm', skin: 'young_asian_male', hair: 'short02', hairTint: 'black', top: 'male_casualsuit01', usual: 'pancakes', when: 'am', line: 'Pancakes, the big stack.' },
];

// 12/13 fix pass 2: more lines per mood (the game now avoids repeating a line within one day; Jaron saw "Perfect cup, perfect seat." twice).
export const REVIEW_LINES = {
  great: ['Perfect cup, perfect seat. See you tomorrow.', 'Warm, quick and clean. Five stars.', 'Best little cafe on the block.', 'Food came out hot and fast.',
    'Friendly staff and a great latte.', 'Lovely spot. We will be back.', 'Everything tasted fresh.', 'Quick service and a clean table. Rare!', 'My new favourite corner.',
    'Cozy, tidy and delicious.', 'Came for coffee, stayed for the food.', 'Fast, hot and cheerful.', 'Great value, great mood.', 'Smiles all round. Thank you!'],
  ok: ['Decent. Nothing to complain about.', 'Fine for a quick bite.', 'Good food, a bit of a wait.', 'Solid. Would stop in again.', 'Not bad at all.',
    'Pretty good, could be quicker.', 'Does the job.', 'Tasty enough, tables were okay.', 'Average visit, fair prices.', 'A fine little place.'],
  slow: ['Waited ages for my order.', 'Service was painfully slow.', 'The line never moved.', 'Good food but I waited far too long.', 'Took forever to get seated and served.',
    'I checked my watch three times.', 'Slow kitchen today.', 'Lovely place, shame about the wait.'],
  dirty: ['Table was filthy.', 'Trash everywhere. Gross.', 'Needs a good clean.', 'Sticky tables and full bins.', 'Dishes piled up around us.', 'Not very tidy in here.', 'Crumbs on the seat and the floor.', 'The bins were overflowing.'],
  raw: ['My food was undercooked.', 'Not cooked through. Yikes.', 'Sent back, still raw in the middle.', 'Needed another few minutes in the pan.', 'Cold and pink in the middle.', 'Rushed out before it was done.', 'Left half of it. Not ready.'],
  burnt: ['Everything tasted burnt.', 'Charcoal on a plate.', 'Smelled like smoke in here.', 'A bit too crispy, honestly.', 'Black edges on everything.', 'Someone forgot the timer.', 'Bitter and burnt, sadly.', 'The kitchen smelled scorched.'],
  walkout: ['Walked out. Nobody served me.', 'Gave up waiting.', 'Left hungry.', 'Never got seen to.', 'Could not get anyone to help.', 'Left before ordering a thing.'],
  nodish: ['Ran out of plates and had to wait.', 'Waited for a clean plate.', 'Food was ready but no plates.', 'Every plate in the place was dirty.', 'Plates ran short at lunch.'],
  sour: ['Not a great visit.', 'Would not rush back.', 'Disappointing.', 'Expected better.', 'A rough meal all round.', 'Two stars at best.', 'Not what I hoped for.', 'Needs work.'],
};
// walkout reasons come with their own text; alternates so the same sentence is not posted twice in one day
export const REVIEW_ALTS = {
  'Gave up waiting in line.': ['The line barely moved. I left.', 'Too long a queue, so I walked.'],
  'Never got my food.': ['Sat there and my food never showed up.', 'Waited at the table, nothing arrived.'],
  'Order never came.': ['My to-go order never appeared.', 'Waited at the counter for nothing.'],
  'The host never came.': ['Nobody showed us to a table.', 'No host, no table. We left.'],
  'Waited too long for my table service.': ['Nobody took our VIP order.', 'For a VIP table the service was missing.'],
  'Sold out of what I wanted.': ['They were out of what I wanted.', 'Nothing left of my favourite.'],
  'Nothing on the menu I wanted.': ['Menu had nothing for me today.', 'Not much choice on the menu.'],
  'Drive-thru took forever.': ['Sat at the window forever.', 'The drive-thru crawled.'],
  'Drive-thru order never arrived.': ['Paid at the window, never got my order.', 'Drive-thru order vanished.'],
};
export const WEATHER = { sun: { name: 'Sunny', mult: 1.0, hot: 0.0 }, cloud: { name: 'Cloudy', mult: 0.95, hot: 0.1 }, rain: { name: 'Rainy', mult: 0.85, hot: 0.35 } };
export const CLOSE_TIPS = ['Tip: workers who keep working gain skill and get faster.', 'Tip: a fryer with dark oil can catch fire. Scrape and clean regularly.', 'Tip: the health inspector never gives notice.', 'Tip: your regulars remember how you treated them.'];

// ---------- Daily deals (12/13, Jaron): each game day 2-3 shop items per category go 35/25/15% off. Seeded by cafe seed + day, so a reload shows the same deals. ----------
// Independent of what is owned (so buying a deal never reshuffles the rest); the shop hides the tag on owned single-slot items. Lot expansions are never on sale.
export const DEAL_PCTS = [35, 25, 15];
export function dealsForDay(seed, day) {
  let a = (((seed | 0) * 73856093) ^ ((day | 0) * 19349663) ^ 0x5bd1e995) >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < 4; i++) r();
  const out = {}; // id -> pct
  const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  for (const [, , kinds] of SHOP_TABS) {
    const pool = Object.keys(EQUIP).filter(id => EQUIP[id].price > 0 && kinds.includes(EQUIP[id].kind));
    const n = Math.min(pool.length, r() < 0.5 ? 2 : 3); const pcts = shuffle([...DEAL_PCTS]);
    shuffle(pool).slice(0, n).forEach((id, i) => { out[id] = pcts[i % pcts.length]; });
  }
  return out;
}
export function salePrice(id, pct) { const d = EQUIP[id]; return pct ? Math.max(1, Math.round(d.price * (100 - pct) / 100)) : d.price; }
