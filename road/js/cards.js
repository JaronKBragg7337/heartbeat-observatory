// What a tap tells you. Facts carry the page they were read on; anything we chose ourselves says so.
import * as S from './story.js';
const{T,DK,FIRST}=S,tag=n=>'#'+(FIRST+n);
const L={fell:'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.266',notch:'https://www.osha.gov/etools/logging/manual-operations/felling/cuts/notches',wedge:'https://www.osha.gov/etools/logging/manual-operations/felling/wedges',sale:'https://www.extension.purdue.edu/extmedia/FNR/FNR-111.pdf',oak:'https://research.fs.usda.gov/silvics/white-oak',skid:'https://www.deere.com/assets/pdfs/common/products/skidders/msk648liiu-648l-ii-skidder.pdf',load:'https://www.tigercat.com/product/234b-loader/',buck:'https://ohioline.osu.edu/factsheet/F-74-12',truck:'https://forestry.mgcafe.uky.edu/sites/forestry.ca.uky.edu/files/forfs18-06_log_truck_study_methods.pdf',tie:'https://www.law.cornell.edu/cfr/text/49/393.116',weigh:'https://www.law.cornell.edu/cfr/text/23/658.17',hours:'https://www.law.cornell.edu/cfr/text/49/395.3',scale:'https://extension.missouri.edu/g5050',bark:'https://www.osha.gov/etools/sawmills/log-handling-sorting-storing/rough-sizing-debarking',mill:'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.265',baird:'https://palletenterprise.com/?p=3665',grade:'https://woodweb.com/knowledge_base/Understanding_Hardwood_Lumber_Grading.html',air:'https://eri.nau.edu/wp-content/uploads/2021/12/Air-Drying-of-Lumber.pdf',stick:'https://eri.nau.edu/wp-content/uploads/2021/12/Air-Drying-Lumber_WI-DNR.pdf',shed:'https://extension.oregonstate.edu/catalog/pub/em-8612-air-shed-drying-lumber',kiln:'https://www.woodweb.com/knowledge_base/fpl_pdfs/chapter07.pdf',fuel:'https://www.fao.org/4/T0269e/t0269e0e.htm',chop:'https://www.osha.gov/etools/machine-guarding/saws/straight-line-gang-rip',dust:'https://www.osha.gov/etools/woodworking/production/wood-dust',amish:'https://www.dutchcrafters.com/blog/?p=6259',insp:'https://www.dutchcrafters.com/blog/?p=6174',bend:'https://www.enterprise.com/en/inspiration/people/indiana-amish-woodworking.html',spray:'https://woodweb.com/knowledge_base/Conversion_Varnish_and_Sanding_Sealer.html',van:'https://www.pensketruckrental.com/commercial-truck-rental/commercial-trucks/semi-trailers/48-and-53-dry-van/',dock:'https://en.wikipedia.org/wiki/Loading_dock',trip:'https://www.ustripplanner.com/trip/jasper-in-to-fort-wayne-in',chair:'https://www.dutchcrafters.com/Amish-Liberty-Mission-Solid-Wood-Dining-Chair/p/68989',teeth:'https://woodweb.com/knowledge_base/When_to_Change_Bandmill_Blades.html',walk:'https://codes.findlaw.com/cfr/title-49-transportation/cfr-sect-49-396-11/'};
const st=(id,x,y,z,r,name,text,src,made)=>({id,x,y,z,r,st:1,kind:'station',name,text,src:L[src],made});
export const STATIONS=[
 st('HAR-SGN-01',101,-5.2,1.6,1.3,'Hard hats past this sign','Nobody walks up on a feller. Everyone stays two tree lengths back until the feller waves them in.','fell'),
 st('HAR-DCK-01',84,17.5,1.2,2.6,'Sawlog pile','The loader sorts logs by what they are good for. The best go for veneer, the next for furniture lumber, the rest for pallets.','buck'),
 st('MIL-YRD-01',196,29,1.6,4,'White oak logs','Logs wait here to be measured. A 16 foot log, 20 inches across its small end, scales at 256 board feet.','scale'),
 st('MIL-DCK-01',228,27,1.1,2.6,'Log deck','Chains carry each log sideways to the start of the saw line.','bark'),
 st('MIL-DBK-01',239.4,33,1.9,1.9,'Debarker','A ring of blades scrapes the bark off, so grit never reaches the big saw. At one real Indiana mill the bark is sold as mulch.','baird'),
 st('MIL-HRG-01',257.6,32.4,2.2,1.9,'Head saw','A band saw taller than a person. The log rides past it on a carriage and loses one board each trip.','mill'),
 st('MIL-CAB-01',250.4,29.2,2.2,1.4,'Sawyer\u2019s cab','The sawyer looks at every log and picks which face to open first.','mill','We placed the cab ourselves. We did not find a source for its size.'),
 st('MIL-EDG-01',272.4,32.2,1.3,1.4,'Edger','Cuts the bark edge off both sides of a board so it comes out straight.','mill'),
 st('MIL-TRM-01',284,29.6,1.7,1.6,'Trim saw','Drops down to square the ends and cut off bad wood.','mill'),
 st('MIL-GRN-01',284,20,.9,2.4,'Green chain','Green means fresh and wet. At one Indiana mill this chain is about 100 feet long, and six people pull boards off it by hand. Ours is shorter.','baird'),
 st('MIL-CYC-01',272.4,48.6,5,2.4,'Sawdust bin','A blower sends the sawdust here. Real mills sell it for animal bedding.','baird'),
 st('MIL-BRK-01',239.4,51.5,1.4,3.4,'Bark pile','On its way to being garden mulch.','baird'),
 st('MIL-OFC-01',312,34,1.8,3.4,'Mill office','Drivers check in here.',null,'Our own layout.'),
 st('DRY-SHD-01',412,26,2.2,4,'Drying shed','A roof and no walls. Sticks between the boards let the wind through. White oak an inch thick needs about 50 to 90 days here.','air'),
 st('DRY-KLN-01',433.3,26,2.6,2.6,'Kiln 1','Closed and running.','kiln'),
 st('DRY-KLN-02',439.9,27,2.6,2.6,'Kiln 2','Starts cool and damp, then gets hotter as the wood dries. Rush white oak and it splits inside, where nobody can see it.','kiln'),
 st('DRY-BLR-01',461.2,28,2.4,3,'Boiler house','Mill scraps can be burned for the heat that dries the boards.','fuel','Our own layout. We did not find a plan of a real one.'),
 st('SHP-CHP-01',537,27.2,1.5,1.4,'Chop saw','Cuts long boards to chair length and leaves out the knots.','chop'),
 st('SHP-RIP-01',544.4,27.2,1.5,1.4,'Rip saw','Cuts boards lengthwise into even strips.','chop'),
 st('SHP-PLN-01',549.4,27.2,1.5,1.3,'Planer','Shaves every strip to the same thickness. The big pipe takes the dust away.','dust'),
 st('SHP-GLU-01',555.2,27.8,1.5,1.4,'Glue up','Four strips become one wide seat. A single wide board would be more likely to warp.','amish','Clamp times are our guess.'),
 st('SHP-CNC-01',561.2,28,1.5,1.7,'CNC router','A computer steers the cutter that scoops out the seat.','dust'),
 st('SHP-LEG-01',568.2,27.6,1.2,1.3,'Legs and slats','At one Ohio chair shop, a single machine shapes four legs a minute. A person checks and hand sands each one.','amish'),
 st('SHP-BND-01',569.4,38.6,1.3,1.7,'Steam bending','Wood goes in wet and hot, then gets pressed into a curve and dried that way.','bend'),
 st('SHP-SND-01',576.3,28.2,1.4,1.7,'Sanding','The slotted wall pulls the dust in. Breathing a lot of oak dust for years can cause nose cancer, so the air matters.','dust'),
 st('SHP-ASM-01',583,28,1.2,1.5,'Assembly','Pegs on one piece fit holes in the next. Glue goes on the walls of the hole, not in a puddle at the bottom.','amish'),
 st('SHP-FIN-01',591.4,29.4,1.8,1.9,'Finish booth','Stain, sealer, a light sand, then two clear coats. The wall behind pulls the spray away.','spray','We show the whole job in ten seconds.'),
 st('SHP-INS-01',598.2,27.7,1.1,1.2,'Inspection','Every piece gets a look after the finish is dry.','insp'),
 st('SHP-PCK-01',603.6,28.2,1.3,1.3,'Pack and label','The chair is boxed, and the box gets the tree\u2019s number.',null,'The number is our idea. It is how you can follow one tree.'),
 st('SHP-DOK-01',611.8,30.1,2.4,1.8,'Dock 1','The floor sits about four feet up so it meets the trailer.','dock'),
 st('HWY-SCL-01',770,-17.6,.5,3.5,'Truck scale','A loaded semi is held to 80,000 pounds on the interstate.','weigh'),
 st('HWY-OFC-01',770,-25,2,3,'Weigh station','Officers check weight and paperwork. Drivers get 11 hours of driving, then 10 hours off.','hours'),
 st('STR-DOK-01',959.8,32,2.4,1.8,'Back door','Boxes get counted here before anyone signs for them.',null,'We found only a short preview of a source for this, so treat it as our best guess.'),
 st('STR-BCH-01',950.6,39,1.3,1.4,'Unbox and check','Somebody opens the box, wipes the chair down and looks for damage.',null,'We found only a short preview of a source for this, so treat it as our best guess.'),
 st('STR-DSK-01',940.4,30.2,1.2,1.6,'Order desk','Carry a chair here and you can buy it. No money moves.',null),
];
const M={
 skidder:['Skidder','HAR','Backs up, grabs the trunk and drags it out. The one we measured from is 26 feet long and weighs 42,159 pounds.','skid'],
 slasher:['Slasher saw','HAR','Holds the trunk still while a round saw cuts it to length. Each log is cut 4 to 6 inches long on purpose, so the ends can be trimmed later.','buck'],
 loader:['Log loader','HAR','A crane with a claw. The one we measured from reaches 32 feet and turns all the way around.','load'],
 logtruck:['Log truck','TRK','In a Kentucky study, trucks like this carried 47 logs on average and weighed about 77,000 pounds loaded. The driver ties the load down before it moves.','truck'],
 flatbed:['Flatbed truck','TRK','Carries packs of boards from the mill to the drying yard, and then to the shop.',null],
 semi:['Semi with a 53 foot van','TRK','Jasper to Fort Wayne is about 247 miles, most of it on I-69. We show it in about a minute.','trip'],
 wloader:['Wheel loader','MIL','Lifts logs off the truck and sets them on the deck.',null],
 forklift:['Forklift','FLT','Boards move in packs, with sticks between the layers so air can get through.','stick'],
 buyercar:['The buyer\u2019s pickup','CAR','Here for one chair.',null],traffic:['Passing pickup','CAR','Just somebody driving by.',null]};
const P={
 feller:['Feller','Cuts the tree down. The notch goes in first, a quarter to a third of the way through, on the side it will fall. Then the back cut.','notch'],
 runner1:['Chair maker','Walks each seat from the glue clamps to the CNC, the sander and the bench.','amish'],runner2:['Finisher','Takes each chair through finish and inspection, then packs it.','insp'],
 dockhand:['Dock hand','Runs each box into the trailer and gets out before the semi leaves.',null],receiver:['Receiver','Meets the truck, counts the boxes and wheels them in.',null],seller:['Salesperson','Unpacks the chair and sets it on the floor.',null],buyer:['Buyer','Sits down first, then pays, then carries the chair out.',null],
 'Log truck driver':['Log truck driver','Checks the load, then drives it to the mill. Drivers get 11 hours of driving a day at most.','hours'],
 'Logger on a break':['Logger on a break','Chainsaw work stops for lightning, strong wind, heavy rain or snow, extreme cold and darkness.','fell'],
 'Head sawyer':['Head sawyer','Runs the big saw. Oak dulls a blade fast, so blades get swapped and sharpened all the time.','teeth'],
 'Debarker operator':['Debarker operator','Sends logs through the ring and watches for stones and metal.',null],
 'Log scaler':['Log scaler','Measures the small end of every log, inside the bark, and works out how much lumber is in it.','scale'],
 'Edger operator':['Edger operator','Feeds boards into the edger. It has fingers that stop a board from kicking back.','mill'],
 'Trim saw operator':['Trim saw operator','Lines up each board so the saws square its ends.','mill'],
 'Green chain puller':['Green chain puller','Pulls wet boards off the chain and stacks them by grade.','baird'],
 'Lumber inspector':['Lumber inspector','Reads both sides of a board and grades it on the worse one.','grade'],
 'Mill hand on a break':['Mill hand on a break','Ear plugs come out, coffee comes out.',null],'Saw filer':['Saw filer','Keeps the big blades sharp.','teeth'],
 'Kiln operator':['Kiln operator','Weighs sample boards to know how wet the wood is. The wettest half decides when the heat can go up.','kiln'],
 'Yard hand on a break':['Yard hand on a break','The wood is drying either way.',null],'Flatbed driver':['Flatbed driver','Waits for the yard to load up.','hours'],
 'Chop saw operator':['Chop saw operator','Cuts around the knots.','chop'],'Rip saw operator':['Rip saw operator','Feeds boards through lengthwise.','chop'],'Planer operator':['Planer operator','Checks the thickness as strips come out.','dust'],
 'Glue-up':['Glue-up','Lays strips side by side so the seat stays flat.','amish'],'CNC operator':['CNC operator','Loads a flat seat and takes out a scooped one.','dust'],'Leg and slat maker':['Leg and slat maker','Checks each leg by hand.','amish'],
 'Sander':['Sander','Holds each seat to the light to find flaws, then sands them out.','amish'],'Chair assembler':['Chair assembler','Fits the pieces dry first, then glues them.','amish'],
 'Finish sprayer':['Finish sprayer','Sprays thin coats and lets each one dry.','spray'],'Final inspector':['Final inspector','Looks at every piece after the finish has dried.','insp'],'Packer':['Packer','Boxes the chair and puts the number on it.',null],
 'Shop office, on a break':['Shop office, on a break','Halfway through a coffee.',null],'Semi driver on a break':['Semi driver on a break','After 8 hours of driving, the law says stop for 30 minutes.','hours'],'Steam bender':['Steam bender','Softens wood with water and heat, then bends it.','bend'],
 'Weigh station officer':['Weigh station officer','The limit on the interstate is 80,000 pounds for the whole truck.','weigh'],'Order desk':['Order desk','Rings up chairs. Yours is free, because this store is not real.',null],Shopper:['Shopper','Just looking.',null]};
// the milestones of one tree, start to finish
const LOG=[[0,'Picked in the woods',''],[24,'Felled','HAR-P-01'],[74.5,'Cut into three logs','HAR-SAW-01'],[104.5,'Left on the log truck','TRK-LOG'],[158.5,'Sawn into boards','MIL-HRG-01'],[199,'Stacked with sticks','MIL-GRN-01'],[241,'Into the drying shed','DRY-SHD-01'],[319,'Into the kiln','DRY-KLN-02'],[349,'Out of the kiln, dry','DRY-FLT-01'],[393.5,'Cut for a chair','SHP-CHP-01'],[434.4,'Seat carved','SHP-CNC-01'],[456,'Put together','SHP-ASM-01'],[474,'Finish dry','SHP-FIN-01'],[488.6,'Boxed and numbered','SHP-PCK-01'],[502,'Left on the semi','TRK-SEMI'],[DK,'Reached the store','STR-DOK-01'],[DK+37,'On the floor','STR-P-02'],[DK+59,'Somebody sat in it','STR-P-03'],[DK+77,'Sold','STR-DSK-01'],[DK+98.4,'Went home','CAR']];
const inT=s=>s<60?'in '+Math.max(1,Math.round(s))+' s':'in '+Math.round(s/60)+' min';
function history(n,u){let k=-1;const[x,y]=S.spotOf(n);LOG.forEach(([a],i)=>{if(u>=a)k=i;});return LOG.map(([a,l,w],i)=>[i?l:`Grew at ${Math.round(x)}, ${Math.round(y)} in the woods`,i<=k?'Day '+Math.max(1,S.day(a)):inT(a-u),i===k?'now':i>k?'later':'',w]);}
export function noteFor(key,u){const d='Day '+Math.max(1,S.day(u));return{air:d+'. Two months in a minute',kiln:u>319&&u<347?d+'. Ten days in 30 seconds':'',scale:d+'. A five hour drive, cut short',finish:d+'. Days of drying, cut short'}[key]||'';}
export function cardFor(q,u,t){
 const n=q.n,h=n!==undefined&&u!==null&&u>-1?history(n,u):null,base={title:q.name||q.id,id:q.id};
 switch(q.kind){
 case 'station':return{...base,text:q.text,src:q.src,made:q.made};
 case 'tree':return{...base,text:n*T>t?`White oak, marked to be cut. The feller gets here ${inT(n*T-t)}.`:'White oak. It is being cut down right now.',facts:[['Two paint marks.','One at eye level and one at the base. The low one stays on the stump and proves this tree was picked.'],['Age:','a trunk this thick is roughly 100 years old. That is our estimate from Forest Service growth rates.']],src:L.sale};
 case 'stump':return{...base,text:'The paint mark at the base is still there. It proves this tree was one of the marked ones.',log:h,src:L.sale};
 case 'stem':return{...base,text:'The top stays in the woods. The trunk goes to the landing.',log:h,src:L.sale};
 case 'log':return{...base,text:q.k?'This log becomes other people\u2019s lumber. The chair comes out of log A.':'The bottom log of the tree. The chair comes out of this one.',log:h,src:L.buck};
 case 'board':return{...base,text:'Wet, heavy and fresh off the saw. It has to dry for months before it can be a chair.',log:h,src:L.air};
 case 'pack':return{...base,text:u<302?'Sticks between the layers let air through. This pack is losing water the slow way.':u<349?'Down to the last of the water. Furniture wood ends up at 6 to 8 percent.':'Dry enough to be furniture.',log:h,src:u<302?L.stick:'https://extension.missouri.edu/g5550'};
 case 'chair':if(!q.live)return{...base,text:q.mine?'This one is yours. It stays wherever you put it, on this phone.':'Pick it up, sit in it, or carry it to the order desk. No real money, ever.',facts:q.mine?[['Bought:',new Date(q.mine).toLocaleString([],{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})]]:[],src:L.chair};return{...base,text:'Solid white oak, 45 inches tall and 19 and three quarter inches wide. It came from tree '+tag(n)+'.',log:h,src:L.chair};
 case 'machine':{const m=M[q.key]||['Machine','',''];return{title:m[0],id:q.id,text:m[2],src:L[m[3]],facts:q.n!==undefined&&u!==null&&/truck|flatbed|semi/.test(q.key)?[['On board:',carry(q.key,q.n)]]:[],made:m[3]?'':'Modeled from general knowledge. We have no source link for it.'};}
 case 'person':{const p=P[q.key]||['Somebody at work',''];return{title:p[0],id:q.id,text:p[1],src:L[p[2]],made:p[2]?'The person is made up. The job is real.':'The person is made up.'};}
 }return base;}
const carry=(k,n)=>k==='logtruck'?`logs from tree ${tag(n)}, on top of a load from other trees`:k==='flatbed'?`boards from tree ${tag(n)}, with room for other packs`:`chair ${tag(n)}, plus other boxes`;
