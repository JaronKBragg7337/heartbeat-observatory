// Made by projects/sizes-board/make_board.py. One field per entry: four sizes, what you need for each, and what is between them.
export const SYMBOLS = "\n<symbol id=\"p\" viewBox=\"0 0 40 100\"><circle cx=\"20\" cy=\"12\" r=\"11\" fill=\"#b8502a\"/><path d=\"M8 28h24l4 34h-7l-2 38H22l-2-34-2 34h-5l-2-38H4z\" fill=\"#b8502a\"/></symbol>\n<symbol id=\"r\" viewBox=\"0 0 40 100\"><rect width=\"40\" height=\"100\" rx=\"3\" fill=\"#3a332c\"/><g fill=\"#6d6154\"><rect x=\"4\" y=\"6\" width=\"32\" height=\"8\"/><rect x=\"4\" y=\"18\" width=\"32\" height=\"8\"/><rect x=\"4\" y=\"30\" width=\"32\" height=\"8\"/><rect x=\"4\" y=\"42\" width=\"32\" height=\"8\"/><rect x=\"4\" y=\"54\" width=\"32\" height=\"8\"/><rect x=\"4\" y=\"66\" width=\"32\" height=\"8\"/><rect x=\"4\" y=\"78\" width=\"32\" height=\"8\"/></g><g fill=\"#7fd6a4\"><circle cx=\"32\" cy=\"10\" r=\"2\"/><circle cx=\"32\" cy=\"22\" r=\"2\"/><circle cx=\"32\" cy=\"34\" r=\"2\"/><circle cx=\"32\" cy=\"58\" r=\"2\"/><circle cx=\"32\" cy=\"70\" r=\"2\"/></g><g fill=\"#f3b562\"><circle cx=\"32\" cy=\"46\" r=\"2\"/><circle cx=\"32\" cy=\"82\" r=\"2\"/></g></symbol><pattern id=\"dt\" width=\"2.9\" height=\"2.9\" patternUnits=\"userSpaceOnUse\"><rect width=\"2.1\" height=\"2.1\" fill=\"#4a433b\"/></pattern>";
export const FIELDS = [
 {
  "id": "news",
  "name": "News",
  "icon": "<path d=\"M5 6h20v18H5zM9 11h12M9 15h12M9 19h7\"/>",
  "pieces": [
   "Find out what happened",
   "Check that it's true",
   "People who trust you"
  ],
  "sizes": [
   {
    "name": "One person",
    "lines": [
     "<b>The Handbasket.</b> Marisa Kabas started it alone.",
     "<b>Paying readers:</b> under 900 at the start of 2025. More than 4,000 by the end.",
     "<b>Hard part:</b> no day off, and no one to catch your mistakes."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#f1dfc4\"/><rect y=\"146\" width=\"358\" height=\"22\" fill=\"#d9bf98\"/><rect x=\"150\" y=\"98\" width=\"176\" height=\"8\" fill=\"#8c6a45\"/><rect x=\"160\" y=\"106\" width=\"8\" height=\"42\" fill=\"#8c6a45\"/><rect x=\"308\" y=\"106\" width=\"8\" height=\"42\" fill=\"#8c6a45\"/><path d=\"M196 96h72l-8-44h-56z\" fill=\"#3a332c\"/><rect x=\"208\" y=\"56\" width=\"48\" height=\"34\" fill=\"#fffaf0\"/><g stroke=\"#8a7d6c\" stroke-width=\"3\"><path d=\"M213 63h26M213 71h38M213 78h38M213 85h30\"/></g><rect x=\"286\" y=\"78\" width=\"13\" height=\"20\" rx=\"2.5\" fill=\"#2b2520\"/><rect x=\"288\" y=\"81\" width=\"9\" height=\"13\" fill=\"#7fd6a4\"/><use href=\"#p\" x=\"88\" y=\"54\" width=\"39\" height=\"94\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "A tiny newsroom",
    "lines": [
     "<b>Indiana Capital Chronicle.</b> Started with one editor and four reporters.",
     "<b>Hard part:</b> choosing what you can't cover."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#dbe7e4\"/><rect y=\"146\" width=\"358\" height=\"22\" fill=\"#b9c4a8\"/><use href=\"#p\" x=\"62\" y=\"72\" width=\"31\" height=\"76\"/><use href=\"#p\" x=\"112\" y=\"72\" width=\"31\" height=\"76\"/><use href=\"#p\" x=\"162\" y=\"72\" width=\"31\" height=\"76\"/><use href=\"#p\" x=\"212\" y=\"72\" width=\"31\" height=\"76\"/><use href=\"#p\" x=\"262\" y=\"72\" width=\"31\" height=\"76\"/><rect x=\"44\" y=\"112\" width=\"270\" height=\"9\" rx=\"2\" fill=\"#8c6a45\"/><rect x=\"56\" y=\"121\" width=\"7\" height=\"27\" fill=\"#8c6a45\"/><rect x=\"295\" y=\"121\" width=\"7\" height=\"27\" fill=\"#8c6a45\"/><g fill=\"#fffaf0\" stroke=\"#8a7d6c\"><rect x=\"96\" y=\"104\" width=\"22\" height=\"8\"/><rect x=\"196\" y=\"104\" width=\"22\" height=\"8\"/><rect x=\"246\" y=\"104\" width=\"22\" height=\"8\"/></g><rect x=\"128\" y=\"22\" width=\"150\" height=\"34\" fill=\"#fffaf0\" stroke=\"#a98f6c\" stroke-width=\"3\"/><text x=\"203\" y=\"45\" text-anchor=\"middle\" font-size=\"17\" font-weight=\"800\" fill=\"#2b2520\" font-family=\"system-ui,Segoe UI,sans-serif\">STATEHOUSE</text>",
    "vb": "0 0 358 168"
   },
   {
    "name": "A real newsroom",
    "lines": [
     "<b>Mirror Indy,</b> in Indianapolis. 22 people.",
     "<b>Hard part:</b> paying 22 people every month."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#dfe4ee\"/><rect y=\"150\" width=\"358\" height=\"18\" fill=\"#b4bccb\"/><use href=\"#p\" x=\"28\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"56\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"84\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"112\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"140\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"168\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"196\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"224\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"252\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"280\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"308\" y=\"54\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"28\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"56\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"84\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"112\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"140\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"168\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"196\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"224\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"252\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"280\" y=\"102\" width=\"18\" height=\"44\"/><use href=\"#p\" x=\"308\" y=\"102\" width=\"18\" height=\"44\"/><path d=\"M20 98h318\" stroke=\"#b4bccb\" stroke-width=\"3\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "The biggest",
    "lines": [
     "<b>The Associated Press.</b> 263 offices, and roughly 3,700 people.",
     "<b>Hard part:</b> one mistake lands everywhere at once."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#22304a\"/><circle cx=\"190\" cy=\"86\" r=\"66\" fill=\"#3f86a8\"/><g fill=\"none\" stroke=\"#74b4d0\" stroke-width=\"1.6\"><ellipse cx=\"190\" cy=\"86\" rx=\"30\" ry=\"66\"/><path d=\"M190 20v132M124 86h132M133 54h114M133 118h114\"/></g><g fill=\"#ffd87a\"><circle cx=\"192.6\" cy=\"86.0\" r=\"1.75\"/><circle cx=\"186.7\" cy=\"89.1\" r=\"1.75\"/><circle cx=\"190.5\" cy=\"80.2\" r=\"1.75\"/><circle cx=\"194.2\" cy=\"91.5\" r=\"1.75\"/><circle cx=\"182.3\" cy=\"84.6\" r=\"1.75\"/><circle cx=\"197.3\" cy=\"81.3\" r=\"1.75\"/><circle cx=\"187.5\" cy=\"95.1\" r=\"1.75\"/><circle cx=\"185.3\" cy=\"77.0\" r=\"1.75\"/><circle cx=\"200.2\" cy=\"89.7\" r=\"1.75\"/><circle cx=\"179.4\" cy=\"90.4\" r=\"1.75\"/><circle cx=\"195.1\" cy=\"75.1\" r=\"1.75\"/><circle cx=\"193.8\" cy=\"98.0\" r=\"1.75\"/><circle cx=\"178.7\" cy=\"79.4\" r=\"1.75\"/><circle cx=\"203.3\" cy=\"83.1\" r=\"1.75\"/><circle cx=\"181.9\" cy=\"97.6\" r=\"1.75\"/><circle cx=\"188.1\" cy=\"71.5\" r=\"1.75\"/><circle cx=\"201.5\" cy=\"95.7\" r=\"1.75\"/><circle cx=\"174.5\" cy=\"86.6\" r=\"1.75\"/><circle cx=\"201.3\" cy=\"74.7\" r=\"1.75\"/><circle cx=\"189.2\" cy=\"102.4\" r=\"1.75\"/><circle cx=\"179.2\" cy=\"73.1\" r=\"1.75\"/><circle cx=\"207.0\" cy=\"88.3\" r=\"1.75\"/><circle cx=\"175.6\" cy=\"96.0\" r=\"1.75\"/><circle cx=\"193.9\" cy=\"68.5\" r=\"1.75\"/><circle cx=\"199.1\" cy=\"101.9\" r=\"1.75\"/><circle cx=\"172.2\" cy=\"80.3\" r=\"1.75\"/><circle cx=\"207.3\" cy=\"78.0\" r=\"1.75\"/><circle cx=\"182.5\" cy=\"103.9\" r=\"1.75\"/><circle cx=\"183.3\" cy=\"67.4\" r=\"1.75\"/><circle cx=\"207.8\" cy=\"95.4\" r=\"1.75\"/><circle cx=\"170.2\" cy=\"91.2\" r=\"1.75\"/><circle cx=\"201.3\" cy=\"68.5\" r=\"1.75\"/><circle cx=\"193.6\" cy=\"106.8\" r=\"1.75\"/><circle cx=\"173.0\" cy=\"72.9\" r=\"1.75\"/><circle cx=\"211.7\" cy=\"84.2\" r=\"1.75\"/><circle cx=\"175.0\" cy=\"102.2\" r=\"1.75\"/><circle cx=\"190.1\" cy=\"63.6\" r=\"1.75\"/><circle cx=\"205.3\" cy=\"102.8\" r=\"1.75\"/><circle cx=\"167.1\" cy=\"83.9\" r=\"1.75\"/><circle cx=\"208.6\" cy=\"71.9\" r=\"1.75\"/><circle cx=\"185.8\" cy=\"109.2\" r=\"1.75\"/><circle cx=\"177.3\" cy=\"65.8\" r=\"1.75\"/><circle cx=\"213.3\" cy=\"92.4\" r=\"1.75\"/><circle cx=\"168.2\" cy=\"97.2\" r=\"1.75\"/><circle cx=\"198.6\" cy=\"62.8\" r=\"1.75\"/><circle cx=\"199.4\" cy=\"109.2\" r=\"1.75\"/><circle cx=\"167.1\" cy=\"75.2\" r=\"1.75\"/><circle cx=\"214.4\" cy=\"78.5\" r=\"1.75\"/><circle cx=\"176.9\" cy=\"108.3\" r=\"1.75\"/><circle cx=\"184.5\" cy=\"60.5\" r=\"1.75\"/><circle cx=\"211.5\" cy=\"101.3\" r=\"1.75\"/><circle cx=\"163.6\" cy=\"89.3\" r=\"1.75\"/><circle cx=\"207.4\" cy=\"65.5\" r=\"1.75\"/><circle cx=\"191.0\" cy=\"113.1\" r=\"1.75\"/><circle cx=\"170.8\" cy=\"66.5\" r=\"1.75\"/><circle cx=\"217.6\" cy=\"87.4\" r=\"1.75\"/><circle cx=\"168.5\" cy=\"103.8\" r=\"1.75\"/><circle cx=\"193.9\" cy=\"58.1\" r=\"1.75\"/><circle cx=\"206.1\" cy=\"109.4\" r=\"1.75\"/><circle cx=\"162.1\" cy=\"79.6\" r=\"1.75\"/><circle cx=\"215.1\" cy=\"71.8\" r=\"1.75\"/><circle cx=\"181.0\" cy=\"113.7\" r=\"1.75\"/><circle cx=\"177.8\" cy=\"59.3\" r=\"1.75\"/><circle cx=\"217.2\" cy=\"97.5\" r=\"1.75\"/><circle cx=\"161.9\" cy=\"95.9\" r=\"1.75\"/><circle cx=\"204.1\" cy=\"59.5\" r=\"1.75\"/><circle cx=\"197.6\" cy=\"115.3\" r=\"1.75\"/><circle cx=\"164.5\" cy=\"69.4\" r=\"1.75\"/><circle cx=\"220.3\" cy=\"80.9\" r=\"1.75\"/><circle cx=\"171.0\" cy=\"110.4\" r=\"1.75\"/><circle cx=\"187.6\" cy=\"55.0\" r=\"1.75\"/><circle cx=\"212.9\" cy=\"107.4\" r=\"1.75\"/><circle cx=\"158.4\" cy=\"85.7\" r=\"1.75\"/><circle cx=\"213.7\" cy=\"64.8\" r=\"1.75\"/><circle cx=\"186.9\" cy=\"117.9\" r=\"1.75\"/><circle cx=\"170.6\" cy=\"60.2\" r=\"1.75\"/><circle cx=\"221.9\" cy=\"92.0\" r=\"1.75\"/><circle cx=\"162.3\" cy=\"103.3\" r=\"1.75\"/><circle cx=\"198.8\" cy=\"54.4\" r=\"1.75\"/><circle cx=\"205.0\" cy=\"115.5\" r=\"1.75\"/><circle cx=\"158.9\" cy=\"74.3\" r=\"1.75\"/><circle cx=\"221.1\" cy=\"73.5\" r=\"1.75\"/><circle cx=\"175.4\" cy=\"116.4\" r=\"1.75\"/><circle cx=\"180.2\" cy=\"53.6\" r=\"1.75\"/><circle cx=\"219.3\" cy=\"103.4\" r=\"1.75\"/><circle cx=\"156.4\" cy=\"93.0\" r=\"1.75\"/><circle cx=\"210.1\" cy=\"58.0\" r=\"1.75\"/><circle cx=\"194.1\" cy=\"120.4\" r=\"1.75\"/><circle cx=\"163.5\" cy=\"63.3\" r=\"1.75\"/><circle cx=\"225.1\" cy=\"84.9\" r=\"1.75\"/><circle cx=\"164.8\" cy=\"110.6\" r=\"1.75\"/><circle cx=\"192.0\" cy=\"50.6\" r=\"1.75\"/><circle cx=\"212.6\" cy=\"113.6\" r=\"1.75\"/><circle cx=\"154.5\" cy=\"80.9\" r=\"1.75\"/><circle cx=\"219.8\" cy=\"65.7\" r=\"1.75\"/><circle cx=\"181.7\" cy=\"121.3\" r=\"1.75\"/><circle cx=\"172.2\" cy=\"54.2\" r=\"1.75\"/><circle cx=\"224.8\" cy=\"97.5\" r=\"1.75\"/><circle cx=\"156.4\" cy=\"101.1\" r=\"1.75\"/><circle cx=\"204.6\" cy=\"52.0\" r=\"1.75\"/><circle cx=\"202.2\" cy=\"121.1\" r=\"1.75\"/><circle cx=\"157.1\" cy=\"68.3\" r=\"1.75\"/><circle cx=\"226.4\" cy=\"76.8\" r=\"1.75\"/><circle cx=\"169.3\" cy=\"117.5\" r=\"1.75\"/><circle cx=\"183.9\" cy=\"48.6\" r=\"1.75\"/><circle cx=\"219.9\" cy=\"109.6\" r=\"1.75\"/><circle cx=\"151.8\" cy=\"88.8\" r=\"1.75\"/><circle cx=\"216.4\" cy=\"58.0\" r=\"1.75\"/><circle cx=\"189.4\" cy=\"124.6\" r=\"1.75\"/><circle cx=\"164.2\" cy=\"57.0\" r=\"1.75\"/><circle cx=\"228.8\" cy=\"90.0\" r=\"1.75\"/><circle cx=\"158.6\" cy=\"109.4\" r=\"1.75\"/><circle cx=\"197.4\" cy=\"47.4\" r=\"1.75\"/><circle cx=\"210.7\" cy=\"119.6\" r=\"1.75\"/><circle cx=\"151.8\" cy=\"75.1\" r=\"1.75\"/><circle cx=\"225.6\" cy=\"68.1\" r=\"1.75\"/><circle cx=\"175.7\" cy=\"123.4\" r=\"1.75\"/><circle cx=\"175.2\" cy=\"48.6\" r=\"1.75\"/><circle cx=\"226.3\" cy=\"103.6\" r=\"1.75\"/><circle cx=\"151.1\" cy=\"97.6\" r=\"1.75\"/><circle cx=\"210.9\" cy=\"51.1\" r=\"1.75\"/><circle cx=\"198.2\" cy=\"126.0\" r=\"1.75\"/><circle cx=\"156.8\" cy=\"61.9\" r=\"1.75\"/><circle cx=\"230.9\" cy=\"81.3\" r=\"1.75\"/><circle cx=\"162.9\" cy=\"117.2\" r=\"1.75\"/><circle cx=\"188.9\" cy=\"44.5\" r=\"1.75\"/><circle cx=\"219.0\" cy=\"116.0\" r=\"1.75\"/><circle cx=\"148.2\" cy=\"83.5\" r=\"1.75\"/><circle cx=\"222.7\" cy=\"59.5\" r=\"1.75\"/><circle cx=\"183.8\" cy=\"127.7\" r=\"1.75\"/><circle cx=\"166.3\" cy=\"50.9\" r=\"1.75\"/><circle cx=\"231.3\" cy=\"95.9\" r=\"1.75\"/><circle cx=\"152.7\" cy=\"106.7\" r=\"1.75\"/><circle cx=\"203.6\" cy=\"45.4\" r=\"1.75\"/><circle cx=\"207.5\" cy=\"125.3\" r=\"1.75\"/><circle cx=\"150.4\" cy=\"68.8\" r=\"1.75\"/><circle cx=\"231.0\" cy=\"71.9\" r=\"1.75\"/><circle cx=\"169.2\" cy=\"124.2\" r=\"1.75\"/><circle cx=\"179.5\" cy=\"43.6\" r=\"1.75\"/><circle cx=\"226.5\" cy=\"110.2\" r=\"1.75\"/><circle cx=\"146.6\" cy=\"92.8\" r=\"1.75\"/><circle cx=\"217.5\" cy=\"51.5\" r=\"1.75\"/><circle cx=\"193.0\" cy=\"130.2\" r=\"1.75\"/><circle cx=\"157.8\" cy=\"55.4\" r=\"1.75\"/><circle cx=\"234.6\" cy=\"86.9\" r=\"1.75\"/><circle cx=\"156.4\" cy=\"115.6\" r=\"1.75\"/><circle cx=\"194.8\" cy=\"41.4\" r=\"1.75\"/><circle cx=\"216.7\" cy=\"122.3\" r=\"1.75\"/><circle cx=\"145.7\" cy=\"77.3\" r=\"1.75\"/><circle cx=\"228.7\" cy=\"62.4\" r=\"1.75\"/><circle cx=\"177.3\" cy=\"129.7\" r=\"1.75\"/><circle cx=\"169.8\" cy=\"45.1\" r=\"1.75\"/><circle cx=\"232.7\" cy=\"102.5\" r=\"1.75\"/><circle cx=\"147.2\" cy=\"102.7\" r=\"1.75\"/><circle cx=\"210.3\" cy=\"44.6\" r=\"1.75\"/><circle cx=\"203.0\" cy=\"130.4\" r=\"1.75\"/><circle cx=\"150.3\" cy=\"62.0\" r=\"1.75\"/><circle cx=\"235.6\" cy=\"76.9\" r=\"1.75\"/><circle cx=\"162.4\" cy=\"123.7\" r=\"1.75\"/><circle cx=\"184.9\" cy=\"39.4\" r=\"1.75\"/><circle cx=\"225.3\" cy=\"117.0\" r=\"1.75\"/><circle cx=\"142.9\" cy=\"87.0\" r=\"1.75\"/><circle cx=\"224.2\" cy=\"53.3\" r=\"1.75\"/><circle cx=\"186.9\" cy=\"133.3\" r=\"1.75\"/><circle cx=\"160.2\" cy=\"48.9\" r=\"1.75\"/><circle cx=\"237.1\" cy=\"93.3\" r=\"1.75\"/><circle cx=\"150.2\" cy=\"112.6\" r=\"1.75\"/><circle cx=\"201.4\" cy=\"39.4\" r=\"1.75\"/><circle cx=\"213.1\" cy=\"128.2\" r=\"1.75\"/><circle cx=\"144.3\" cy=\"70.4\" r=\"1.75\"/><circle cx=\"234.3\" cy=\"66.6\" r=\"1.75\"/><circle cx=\"170.4\" cy=\"130.4\" r=\"1.75\"/><circle cx=\"174.4\" cy=\"39.9\" r=\"1.75\"/><circle cx=\"232.8\" cy=\"109.6\" r=\"1.75\"/><circle cx=\"142.4\" cy=\"97.6\" r=\"1.75\"/><circle cx=\"217.4\" cy=\"45.2\" r=\"1.75\"/><circle cx=\"197.4\" cy=\"134.7\" r=\"1.75\"/><circle cx=\"151.5\" cy=\"55.0\" r=\"1.75\"/><circle cx=\"239.4\" cy=\"82.9\" r=\"1.75\"/><circle cx=\"155.6\" cy=\"121.8\" r=\"1.75\"/><circle cx=\"191.2\" cy=\"36.2\" r=\"1.75\"/><circle cx=\"222.8\" cy=\"123.6\" r=\"1.75\"/><circle cx=\"140.2\" cy=\"80.4\" r=\"1.75\"/><circle cx=\"230.6\" cy=\"56.4\" r=\"1.75\"/><circle cx=\"180.0\" cy=\"135.4\" r=\"1.75\"/><circle cx=\"163.9\" cy=\"42.7\" r=\"1.75\"/><circle cx=\"238.6\" cy=\"100.3\" r=\"1.75\"/><circle cx=\"144.4\" cy=\"108.3\" r=\"1.75\"/><circle cx=\"208.6\" cy=\"38.6\" r=\"1.75\"/><circle cx=\"208.3\" cy=\"133.6\" r=\"1.75\"/><circle cx=\"144.2\" cy=\"63.2\" r=\"1.75\"/><circle cx=\"239.3\" cy=\"71.8\" r=\"1.75\"/><circle cx=\"163.1\" cy=\"129.9\" r=\"1.75\"/><circle cx=\"180.2\" cy=\"35.4\" r=\"1.75\"/><circle cx=\"231.6\" cy=\"116.8\" r=\"1.75\"/><circle cx=\"138.4\" cy=\"91.4\" r=\"1.75\"/><circle cx=\"224.5\" cy=\"47.1\" r=\"1.75\"/><circle cx=\"190.9\" cy=\"138.1\" r=\"1.75\"/><circle cx=\"154.1\" cy=\"48.1\" r=\"1.75\"/><circle cx=\"242.2\" cy=\"89.7\" r=\"1.75\"/><circle cx=\"148.9\" cy=\"118.7\" r=\"1.75\"/><circle cx=\"198.3\" cy=\"34.0\" r=\"1.75\"/><circle cx=\"219.1\" cy=\"130.0\" r=\"1.75\"/><circle cx=\"138.7\" cy=\"73.1\" r=\"1.75\"/><circle cx=\"236.6\" cy=\"60.8\" r=\"1.75\"/><circle cx=\"172.6\" cy=\"136.2\" r=\"1.75\"/><circle cx=\"168.8\" cy=\"37.1\" r=\"1.75\"/><circle cx=\"238.8\" cy=\"107.8\" r=\"1.75\"/><circle cx=\"139.2\" cy=\"102.9\" r=\"1.75\"/><circle cx=\"216.1\" cy=\"39.1\" r=\"1.75\"/><circle cx=\"202.4\" cy=\"138.3\" r=\"1.75\"/><circle cx=\"145.4\" cy=\"55.7\" r=\"1.75\"/><circle cx=\"243.5\" cy=\"78.1\" r=\"1.75\"/><circle cx=\"155.8\" cy=\"128.0\" r=\"1.75\"/><circle cx=\"186.8\" cy=\"31.8\" r=\"1.75\"/><circle cx=\"229.1\" cy=\"123.9\" r=\"1.75\"/><circle cx=\"135.5\" cy=\"84.4\" r=\"1.75\"/><circle cx=\"231.4\" cy=\"50.3\" r=\"1.75\"/><circle cx=\"183.6\" cy=\"140.4\" r=\"1.75\"/><circle cx=\"157.9\" cy=\"41.4\" r=\"1.75\"/><circle cx=\"243.9\" cy=\"97.2\" r=\"1.75\"/><circle cx=\"142.6\" cy=\"114.2\" r=\"1.75\"/><circle cx=\"205.9\" cy=\"33.0\" r=\"1.75\"/><circle cx=\"214.1\" cy=\"135.9\" r=\"1.75\"/><circle cx=\"138.4\" cy=\"65.4\" r=\"1.75\"/><circle cx=\"242.1\" cy=\"66.3\" r=\"1.75\"/><circle cx=\"164.9\" cy=\"135.8\" r=\"1.75\"/><circle cx=\"174.8\" cy=\"32.2\" r=\"1.75\"/><circle cx=\"237.7\" cy=\"115.5\" r=\"1.75\"/><circle cx=\"134.8\" cy=\"96.5\" r=\"1.75\"/><circle cx=\"223.7\" cy=\"40.9\" r=\"1.75\"/><circle cx=\"195.6\" cy=\"142.1\" r=\"1.75\"/><circle cx=\"147.8\" cy=\"48.3\" r=\"1.75\"/><circle cx=\"246.7\" cy=\"85.3\" r=\"1.75\"/><circle cx=\"148.6\" cy=\"124.9\" r=\"1.75\"/><circle cx=\"194.3\" cy=\"29.3\" r=\"1.75\"/><circle cx=\"225.2\" cy=\"130.8\" r=\"1.75\"/><circle cx=\"133.6\" cy=\"76.7\" r=\"1.75\"/><circle cx=\"237.9\" cy=\"54.7\" r=\"1.75\"/><circle cx=\"175.8\" cy=\"141.6\" r=\"1.75\"/><circle cx=\"162.9\" cy=\"35.3\" r=\"1.75\"/><circle cx=\"244.4\" cy=\"105.1\" r=\"1.75\"/><circle cx=\"136.9\" cy=\"108.7\" r=\"1.75\"/><circle cx=\"213.9\" cy=\"33.3\" r=\"1.75\"/><circle cx=\"208.0\" cy=\"141.1\" r=\"1.75\"/><circle cx=\"139.4\" cy=\"57.5\" r=\"1.75\"/><circle cx=\"246.7\" cy=\"72.8\" r=\"1.75\"/><circle cx=\"157.0\" cy=\"134.1\" r=\"1.75\"/><circle cx=\"181.8\" cy=\"28.1\" r=\"1.75\"/><circle cx=\"235.2\" cy=\"123.2\" r=\"1.75\"/><circle cx=\"131.4\" cy=\"89.1\" r=\"1.75\"/><circle cx=\"231.2\" cy=\"44.0\" r=\"1.75\"/><circle cx=\"188.0\" cy=\"144.9\" r=\"1.75\"/><circle cx=\"151.6\" cy=\"41.1\" r=\"1.75\"/><circle cx=\"248.7\" cy=\"93.2\" r=\"1.75\"/><circle cx=\"141.8\" cy=\"120.4\" r=\"1.75\"/><circle cx=\"202.3\" cy=\"27.9\" r=\"1.75\"/><circle cx=\"220.2\" cy=\"137.3\" r=\"1.75\"/><circle cx=\"133.0\" cy=\"68.6\" r=\"1.75\"/><circle cx=\"243.9\" cy=\"60.3\" r=\"1.75\"/><circle cx=\"167.6\" cy=\"141.5\" r=\"1.75\"/><circle cx=\"169.0\" cy=\"29.8\" r=\"1.75\"/><circle cx=\"243.5\" cy=\"113.3\" r=\"1.75\"/></g><use href=\"#p\" x=\"276\" y=\"124\" width=\"11\" height=\"28\"/><text x=\"292\" y=\"144\" font-size=\"12.5\" font-weight=\"800\" fill=\"#ffd9c2\" font-family=\"system-ui,Segoe UI,sans-serif\">a person</text><text x=\"14\" y=\"158\" font-size=\"12.5\" font-weight=\"800\" fill=\"#ffd87a\" font-family=\"system-ui,Segoe UI,sans-serif\">1 dot = 1 office</text>",
    "vb": "0 0 358 168"
   }
  ],
  "have": [
   {
    "s": 1,
    "t": "I put out news on a regular schedule"
   },
   {
    "s": 1,
    "t": "I show where every story came from"
   },
   {
    "s": 1,
    "t": "I fix my mistakes in public"
   },
   {
    "s": 1,
    "t": "People come back for more"
   },
   {
    "s": 2,
    "t": "I have a team, people or AIs"
   },
   {
    "s": 2,
    "t": "We do our own reporting"
   },
   {
    "s": 2,
    "t": "Readers, grants or ads help pay for it"
   },
   {
    "s": 2,
    "t": "We have a lawyer we can call"
   },
   {
    "s": 3,
    "t": "I pay a full-time staff"
   },
   {
    "s": 3,
    "t": "An editor checks everything first"
   },
   {
    "s": 3,
    "t": "We cover one place or subject better than anyone"
   },
   {
    "s": 4,
    "t": "We have offices in other countries"
   },
   {
    "s": 4,
    "t": "Other newsrooms pay to use our news"
   }
  ],
  "between": [
   [
    "Put up a corrections page, and use it.",
    "Do one story nobody else has. Call someone, or show up.",
    "Give people one reason to come back at the same time every day.",
    "Get one reader or local business to help pay."
   ],
   [
    "Pick a place or a subject and know it best.",
    "Get money from more than one kind of source.",
    "Hire an editor whose job is saying no.",
    "Have a lawyer before you need one."
   ],
   [
    "Put people in other cities, then other countries.",
    "Sell your news to other newsrooms.",
    "Check everything twice, because one mistake travels.",
    "Stay trusted for decades."
   ]
  ],
  "end": [
   "Same three pieces at every size.",
   "The people change. Checking it's true never does."
  ],
  "src": "The Handbasket: Marisa Kabas's year-end post. Capital Chronicle: its About page, the size it started at. Mirror Indy: May 2026 staff profile. AP: Report for America partner page; staff number is an outside estimate."
 },
 {
  "id": "games",
  "name": "Games",
  "icon": "<path d=\"M9 9h16a6 6 0 0 1 0 13c-3 0-4-3-8-3s-5 3-8 3A6 6 0 0 1 9 9zM10 13v5M7.500 15.500h5M23 14v.1M26 17v.1\"/>",
  "pieces": [
   "A fun idea",
   "A way to build it",
   "People who find it"
  ],
  "sizes": [
   {
    "name": "One person",
    "lines": [
     "<b>Stardew Valley.</b> Eric Barone made it mostly by himself.",
     "<b>Sold:</b> over 50 million copies.",
     "<b>Hard part:</b> years of doing every job alone."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#e6ddf0\"/><rect y=\"146\" width=\"358\" height=\"22\" fill=\"#c4b4d6\"/><rect x=\"150\" y=\"98\" width=\"176\" height=\"8\" fill=\"#8c6a45\"/><rect x=\"160\" y=\"106\" width=\"8\" height=\"42\" fill=\"#8c6a45\"/><rect x=\"308\" y=\"106\" width=\"8\" height=\"42\" fill=\"#8c6a45\"/><rect x=\"180\" y=\"34\" width=\"96\" height=\"58\" rx=\"3\" fill=\"#3a332c\"/><rect x=\"185\" y=\"39\" width=\"86\" height=\"48\" fill=\"#8fc7d8\"/><path d=\"M185 70h86v17h-86z\" fill=\"#7fae5c\"/><circle cx=\"254\" cy=\"50\" r=\"6\" fill=\"#ffd87a\"/><path d=\"M200 70v-12l9-7 9 7v12z\" fill=\"#a65a3a\"/><g fill=\"#5b8a3c\"><circle cx=\"232\" cy=\"66\" r=\"6\"/><rect x=\"230.5\" y=\"68\" width=\"3\" height=\"8\"/></g><rect x=\"222\" y=\"92\" width=\"12\" height=\"6\" fill=\"#3a332c\"/><rect x=\"290\" y=\"82\" width=\"22\" height=\"16\" rx=\"7\" fill=\"#2b2520\"/><use href=\"#p\" x=\"88\" y=\"54\" width=\"39\" height=\"94\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "A few friends",
    "lines": [
     "<b>Hollow Knight,</b> by Team Cherry. A tiny office, and leftover lunches to save money.",
     "<b>Sold:</b> about 15 million copies.",
     "<b>Hard part:</b> money runs out before the game is done."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#dce6ec\"/><rect y=\"146\" width=\"358\" height=\"22\" fill=\"#b4c0c8\"/><rect x=\"40\" y=\"26\" width=\"278\" height=\"120\" fill=\"#f3ead9\"/><rect x=\"60\" y=\"112\" width=\"238\" height=\"7\" fill=\"#8c6a45\"/><rect x=\"70\" y=\"119\" width=\"6\" height=\"28\" fill=\"#8c6a45\"/><rect x=\"282\" y=\"119\" width=\"6\" height=\"28\" fill=\"#8c6a45\"/><g fill=\"#3a332c\"><rect x=\"82\" y=\"80\" width=\"46\" height=\"30\" rx=\"2\"/><rect x=\"156\" y=\"80\" width=\"46\" height=\"30\" rx=\"2\"/><rect x=\"230\" y=\"80\" width=\"46\" height=\"30\" rx=\"2\"/></g><g fill=\"#6f7fb8\"><rect x=\"86\" y=\"84\" width=\"38\" height=\"22\"/><rect x=\"160\" y=\"84\" width=\"38\" height=\"22\"/><rect x=\"234\" y=\"84\" width=\"38\" height=\"22\"/></g><g fill=\"#fffaf0\" stroke=\"#8c6a45\" stroke-width=\"1.5\"><rect x=\"134\" y=\"104\" width=\"16\" height=\"8\" rx=\"2\"/><rect x=\"208\" y=\"104\" width=\"16\" height=\"8\" rx=\"2\"/></g><use href=\"#p\" x=\"56\" y=\"72\" width=\"30\" height=\"74\"/><use href=\"#p\" x=\"130\" y=\"72\" width=\"30\" height=\"74\"/><use href=\"#p\" x=\"276\" y=\"72\" width=\"30\" height=\"74\"/><rect x=\"150\" y=\"38\" width=\"58\" height=\"26\" fill=\"#cfe3ea\" stroke=\"#a98f6c\" stroke-width=\"3\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "A real studio",
    "lines": [
     "<b>Baldur's Gate 3,</b> by Larian. More than 500 people in 7 studios.",
     "<b>Hard part:</b> keeping 500 people on the same idea."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#e3e9dc\"/><rect y=\"153\" width=\"358\" height=\"15\" fill=\"#b9c4a8\"/><rect x=\"18\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"65\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"112\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"159\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"206\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"253\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"300\" y=\"112\" width=\"39\" height=\"41\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><g transform=\"translate(22.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(22.0 132.6)\"><rect width=\"17.4\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(69.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(69.0 132.6)\"><rect width=\"17.4\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(116.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(116.0 132.6)\"><rect width=\"17.4\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(163.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(163.0 132.6)\"><rect width=\"14.5\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(210.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(210.0 132.6)\"><rect width=\"14.5\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(257.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(257.0 132.6)\"><rect width=\"14.5\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(304.0 135.5)\"><rect width=\"31.9\" height=\"17.4\" fill=\"url(#dt)\"/></g><g transform=\"translate(304.0 132.6)\"><rect width=\"14.5\" height=\"2.9\" fill=\"url(#dt)\"/></g><circle cx=\"23\" cy=\"151\" r=\"3.4\" fill=\"#b8502a\"/><path d=\"M27 146L52 96\" stroke=\"#b8502a\" stroke-width=\"1.6\"/><text x=\"56\" y=\"94\" font-size=\"12.5\" font-weight=\"800\" fill=\"#7a2f12\" font-family=\"system-ui,Segoe UI,sans-serif\">one person. Each dot is one worker.</text>",
    "vb": "0 0 358 168"
   },
   {
    "name": "The biggest",
    "lines": [
     "<b>Grand Theft Auto VI,</b> by Rockstar. About 4,700 people in 12 offices.",
     "<b>Hard part:</b> years of paychecks before one copy sells."
    ],
    "scene": "<rect y=\"-46\" width=\"358\" height=\"214\" fill=\"#d9dfe8\"/><text x=\"50\" y=\"-14\" font-size=\"13.5\" font-weight=\"800\" fill=\"#7a2f12\" font-family=\"system-ui,Segoe UI,sans-serif\">Same size dots as picture 3.</text><rect x=\"11.0\" y=\"12\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"67.5\" y=\"12\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"124.0\" y=\"12\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"180.5\" y=\"12\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"237.0\" y=\"12\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"293.5\" y=\"12\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"11.0\" y=\"88\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"67.5\" y=\"88\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"124.0\" y=\"88\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"180.5\" y=\"88\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"237.0\" y=\"88\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><rect x=\"293.5\" y=\"88\" width=\"52\" height=\"75\" fill=\"#fffaf0\" stroke=\"#a9a08e\" stroke-width=\"1.5\"/><g transform=\"translate(14.0 17.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(14.0 14.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(70.5 17.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(70.5 14.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(127.0 17.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(127.0 14.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(183.5 17.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(183.5 14.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(240.0 17.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(240.0 14.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(296.5 17.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(296.5 14.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(14.0 93.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(14.0 90.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(70.5 93.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(70.5 90.4)\"><rect width=\"23.2\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(127.0 93.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(127.0 90.4)\"><rect width=\"20.3\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(183.5 93.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(183.5 90.4)\"><rect width=\"20.3\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(240.0 93.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(240.0 90.4)\"><rect width=\"20.3\" height=\"2.9\" fill=\"url(#dt)\"/></g><g transform=\"translate(296.5 93.3)\"><rect width=\"46.4\" height=\"69.6\" fill=\"url(#dt)\"/></g><g transform=\"translate(296.5 90.4)\"><rect width=\"20.3\" height=\"2.9\" fill=\"url(#dt)\"/></g><circle cx=\"184.5\" cy=\"161\" r=\"3.4\" fill=\"#b8502a\"/>",
    "vb": "0 -46 358 214"
   }
  ],
  "have": [
   {
    "s": 1,
    "t": "I have a game people can play"
   },
   {
    "s": 1,
    "t": "I finished one and put it out"
   },
   {
    "s": 1,
    "t": "Someone I don't know has played it"
   },
   {
    "s": 2,
    "t": "I have a team, people or AIs"
   },
   {
    "s": 2,
    "t": "It's on a store like Steam"
   },
   {
    "s": 2,
    "t": "People have paid for it"
   },
   {
    "s": 2,
    "t": "We can pay our bills for a year"
   },
   {
    "s": 3,
    "t": "I pay a full-time team"
   },
   {
    "s": 3,
    "t": "We have more than one game out"
   },
   {
    "s": 3,
    "t": "We sold over 100,000 copies"
   },
   {
    "s": 4,
    "t": "We have studios in several cities"
   },
   {
    "s": 4,
    "t": "Millions of people play every month"
   }
  ],
  "between": [
   [
    "Let ten strangers play it, and watch where they quit.",
    "Fix those spots before you add anything new.",
    "Put up a store page and collect the people who want it.",
    "Get help with the job you're worst at."
   ],
   [
    "Save enough to pay everyone for a year.",
    "Start the next game before the first one fades.",
    "Hire someone whose whole job is keeping people organized.",
    "Talk to your players every week."
   ],
   [
    "Open studios in more than one city.",
    "Run several games at once.",
    "Spend big on telling people about it, not only on making it.",
    "Keep thousands of jobs going for years between games."
   ]
  ],
  "end": [
   "Same three pieces at every size.",
   "The team gets bigger. The fun doesn't have to."
  ],
  "src": "Pictures 3 and 4 use the same size dot for one worker. Stardew Valley: VGChartz, Feb 2026. Hollow Knight: Team Cherry via KitGuru and GamesRadar. Larian: its own job listing. Rockstar: 2026 press reports."
 },
 {
  "id": "email",
  "name": "Email",
  "icon": "<path d=\"M4 7h24v16H4zM4 8l12 9 12-9\"/>",
  "pieces": [
   "A name",
   "A computer always on",
   "Trust"
  ],
  "sizes": [
   {
    "name": "One person",
    "lines": [
     "<b>The computer:</b> one small box, or one you borrow.",
     "<b>Mail for:</b> you and a handful of others.",
     "<b>Hard part:</b> getting Gmail to trust your mail."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#f1dfc4\"/><rect y=\"146\" width=\"358\" height=\"22\" fill=\"#d9bf98\"/><rect x=\"216\" y=\"22\" width=\"70\" height=\"56\" rx=\"3\" fill=\"#cfe3ea\" stroke=\"#a98f6c\" stroke-width=\"4\"/><path d=\"M251 22v56M216 50h70\" stroke=\"#a98f6c\" stroke-width=\"3\"/><rect x=\"146\" y=\"98\" width=\"176\" height=\"8\" fill=\"#8c6a45\"/><rect x=\"156\" y=\"106\" width=\"8\" height=\"42\" fill=\"#8c6a45\"/><rect x=\"304\" y=\"106\" width=\"8\" height=\"42\" fill=\"#8c6a45\"/><rect x=\"184\" y=\"52\" width=\"66\" height=\"40\" rx=\"3\" fill=\"#3a332c\"/><rect x=\"189\" y=\"57\" width=\"56\" height=\"30\" fill=\"#8fc7d8\"/><path d=\"M200 65h34l-17 12z\" fill=\"#fffaf0\"/><rect x=\"211\" y=\"92\" width=\"12\" height=\"6\" fill=\"#3a332c\"/><rect x=\"268\" y=\"72\" width=\"34\" height=\"26\" rx=\"3\" fill=\"#3a332c\"/><circle cx=\"295\" cy=\"79\" r=\"2.4\" fill=\"#7fd6a4\"/><path d=\"M273 88h18\" stroke=\"#6d6154\" stroke-width=\"3\"/><use href=\"#p\" x=\"84\" y=\"36\" width=\"46\" height=\"112\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "The garage hobby",
    "lines": [
     "<b>The computer:</b> a few used servers on a rack, with a fan to cool them.",
     "<b>Mail for:</b> family, friends, a club, a small business or two.",
     "<b>Hard part:</b> it's all on you. Power goes out, mail stops."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#dbe7e4\"/><rect y=\"146\" width=\"358\" height=\"22\" fill=\"#b9c4a8\"/><path d=\"M40 62L179 14l139 48z\" fill=\"#a65a3a\"/><rect x=\"54\" y=\"62\" width=\"250\" height=\"86\" fill=\"#efe3cf\"/><rect x=\"74\" y=\"74\" width=\"210\" height=\"74\" fill=\"#5b5046\"/><g fill=\"#e4d6bf\"><rect x=\"74\" y=\"70\" width=\"210\" height=\"7\"/></g><use href=\"#r\" x=\"150\" y=\"84\" width=\"26\" height=\"64\"/><use href=\"#r\" x=\"180\" y=\"84\" width=\"26\" height=\"64\"/><use href=\"#r\" x=\"210\" y=\"84\" width=\"26\" height=\"64\"/><path d=\"M163 84c0-8 60-8 60 0\" stroke=\"#7fb6d6\" stroke-width=\"2.4\" fill=\"none\"/><circle cx=\"262\" cy=\"104\" r=\"13\" fill=\"#d8cdbb\"/><path d=\"M262 104l0-10M262 104l9 5M262 104l-9 5\" stroke=\"#5b5046\" stroke-width=\"4\" stroke-linecap=\"round\"/><rect x=\"259\" y=\"117\" width=\"6\" height=\"31\" fill=\"#d8cdbb\"/><use href=\"#p\" x=\"102\" y=\"80\" width=\"28\" height=\"68\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "A real email company",
    "lines": [
     "<b>Like Fastmail.</b> They own the servers but rent the room, inside other people's data centers.",
     "<b>Mail for:</b> hundreds of thousands of customers.",
     "<b>Hard part:</b> it has to stay up all day and night."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#cfd6dc\"/><path d=\"M0 168L70 128h218l70 40z\" fill=\"#a9b2ba\"/><path d=\"M0 0l70 34h218l70-34z\" fill=\"#e6ebee\"/><rect x=\"70\" y=\"34\" width=\"218\" height=\"94\" fill=\"#bac3ca\"/><g stroke=\"#fff\" stroke-width=\"5\"><path d=\"M130 6l12 22M228 6l-12 22\"/></g><g><use href=\"#r\" x=\"84\" y=\"74\" width=\"22\" height=\"54\"/><use href=\"#r\" x=\"108\" y=\"74\" width=\"22\" height=\"54\"/><use href=\"#r\" x=\"132\" y=\"74\" width=\"22\" height=\"54\"/><use href=\"#r\" x=\"204\" y=\"74\" width=\"22\" height=\"54\"/><use href=\"#r\" x=\"228\" y=\"74\" width=\"22\" height=\"54\"/><use href=\"#r\" x=\"252\" y=\"74\" width=\"22\" height=\"54\"/></g><path d=\"M0 40l56 26v72L0 168z\" fill=\"#3a332c\"/><path d=\"M358 40l-56 26v72l56 30z\" fill=\"#3a332c\"/><g fill=\"#7fd6a4\"><circle cx=\"12\" cy=\"66\" r=\"2.6\"/><circle cx=\"30\" cy=\"80\" r=\"2.4\"/><circle cx=\"46\" cy=\"92\" r=\"2\"/><circle cx=\"14\" cy=\"104\" r=\"2.6\"/><circle cx=\"32\" cy=\"112\" r=\"2.4\"/><circle cx=\"346\" cy=\"66\" r=\"2.6\"/><circle cx=\"328\" cy=\"80\" r=\"2.4\"/><circle cx=\"312\" cy=\"92\" r=\"2\"/><circle cx=\"344\" cy=\"104\" r=\"2.6\"/><circle cx=\"326\" cy=\"112\" r=\"2.4\"/></g><use href=\"#p\" x=\"170\" y=\"86\" width=\"19\" height=\"48\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "Google",
    "lines": [
     "<b>The computer:</b> giant campuses around the world. One is in Fort Wayne, Indiana: $2 billion, on about 890 acres.",
     "<b>Mail for:</b> around 1.8 billion people.",
     "<b>Hard part:</b> power, cooling and land."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#bcd9e6\"/><rect y=\"74\" width=\"358\" height=\"94\" fill=\"#9fb57f\"/><g><path d=\"M20 84l24-12h118l-14 12z\" fill=\"#f4f1ea\"/><rect x=\"20\" y=\"84\" width=\"128\" height=\"20\" fill=\"#d9d4c8\"/><path d=\"M148 84l14-12v20l-14 12z\" fill=\"#b9b3a5\"/><path d=\"M196 84l24-12h118l-14 12z\" fill=\"#f4f1ea\"/><rect x=\"196\" y=\"84\" width=\"128\" height=\"20\" fill=\"#d9d4c8\"/><path d=\"M324 84l14-12v20l-14 12z\" fill=\"#b9b3a5\"/><path d=\"M8 126l28-14h136l-16 14z\" fill=\"#f4f1ea\"/><rect x=\"8\" y=\"126\" width=\"148\" height=\"24\" fill=\"#d9d4c8\"/><path d=\"M156 126l16-14v24l-16 14z\" fill=\"#b9b3a5\"/><path d=\"M200 126l28-14h124l-16 14z\" fill=\"#f4f1ea\"/><rect x=\"200\" y=\"126\" width=\"136\" height=\"24\" fill=\"#d9d4c8\"/><path d=\"M336 126l16-14v24l-16 14z\" fill=\"#b9b3a5\"/></g><g fill=\"#8c9aa3\"><rect x=\"52\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"70\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"88\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"106\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"228\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"246\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"264\" y=\"73\" width=\"8\" height=\"6\"/><rect x=\"282\" y=\"73\" width=\"8\" height=\"6\"/></g><g fill=\"#fff\" opacity=\".85\"><ellipse cx=\"66\" cy=\"60\" rx=\"13\" ry=\"8\"/><ellipse cx=\"78\" cy=\"50\" rx=\"11\" ry=\"7\"/><ellipse cx=\"256\" cy=\"60\" rx=\"13\" ry=\"8\"/><ellipse cx=\"268\" cy=\"49\" rx=\"12\" ry=\"7\"/></g><g stroke=\"#5b5046\" stroke-width=\"2\" fill=\"none\"><path d=\"M176 74V38M168 46h16M170 54h12M176 74l-6 0M176 74l6 0\"/><path d=\"M168 46C120 58 60 40 0 46M184 46c50 12 110-6 174 0\" stroke-width=\"1.2\"/></g><use href=\"#p\" x=\"180.5\" y=\"150\" width=\"4\" height=\"10\"/><path d=\"M196 160h-8\" stroke=\"#b8502a\" stroke-width=\"2\"/><text x=\"199\" y=\"164.5\" font-size=\"12.5\" font-weight=\"800\" fill=\"#7a2f12\" font-family=\"system-ui,Segoe UI,sans-serif\">a person</text>",
    "vb": "0 0 358 168"
   }
  ],
  "have": [
   {
    "s": 1,
    "t": "I have my own web name, like yourname.com"
   },
   {
    "s": 1,
    "t": "I can get mail at that name"
   },
   {
    "s": 1,
    "t": "I can send mail from it and it doesn't land in junk"
   },
   {
    "s": 2,
    "t": "My mail runs on a computer I own"
   },
   {
    "s": 2,
    "t": "Other people have mailboxes with me"
   },
   {
    "s": 2,
    "t": "I keep a copy of everything somewhere else"
   },
   {
    "s": 2,
    "t": "It stays up when my power goes out"
   },
   {
    "s": 3,
    "t": "People pay me for email"
   },
   {
    "s": 3,
    "t": "I have servers in more than one city"
   },
   {
    "s": 3,
    "t": "Someone answers when customers need help"
   },
   {
    "s": 4,
    "t": "I have my own data centers"
   },
   {
    "s": 4,
    "t": "Millions of people use it"
   }
  ],
  "between": [
   [
    "Get your mail trusted. Three small records prove it's really you (they're called SPF, DKIM and DMARC).",
    "Move the mail to a computer you own, and keep the old way running until it works.",
    "Give one family member a mailbox and see what breaks.",
    "Add a battery backup and a second copy of everything."
   ],
   [
    "Charge your first ten people.",
    "Rent space in a real data center instead of your garage.",
    "Write down who gets the call when it breaks.",
    "Keep a second copy in another city."
   ],
   [
    "Go from thousands of people to millions.",
    "Build your own server rooms once renting costs more.",
    "Hire teams just for spam and break-ins.",
    "Line up power and land years ahead."
   ]
  ],
  "end": [
   "Same three pieces at every size.",
   "Only the computer gets bigger."
  ],
  "src": "Fastmail: its own blog and 2026 press. Google Fort Wayne: Indiana IEDC, Site Selection, WISH-TV; whether Gmail runs there is not known. 1.8 billion is an outside estimate."
 },
 {
  "id": "river",
  "name": "River power",
  "icon": "<path d=\"M3 10q5-6 10 0t10 0 8 0M3 19q5-6 10 0t10 0 8 0\"/>",
  "pieces": [
   "Moving water",
   "Something that spins",
   "Spin into power"
  ],
  "sizes": [
   {
    "name": "One person",
    "lines": [
     "<b>The machine:</b> a small turbine on a rope, like the WaterLily. You drop it in a fast river.",
     "<b>Makes:</b> up to 15 watts. It charges a phone.",
     "<b>Hard part:</b> slow water gives you almost nothing."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#dcebd9\"/><path d=\"M0 92h358v14H0z\" fill=\"#9fb57f\"/><path d=\"M0 104q90-10 180 0t178 0v64H0z\" fill=\"#5fa9c9\"/><g stroke=\"#cfe8f2\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"><path d=\"M16 124h40M92 146h52M300 122h40M250 152h36M30 156h24\"/></g><use href=\"#p\" x=\"66\" y=\"8\" width=\"38\" height=\"94\"/><path d=\"M100 50C140 66 168 90 196 124\" stroke=\"#2b2520\" stroke-width=\"2\" fill=\"none\"/><g transform=\"translate(216 130)\"><circle r=\"21\" fill=\"#fffaf0\" stroke=\"#2b2520\" stroke-width=\"4\"/><g stroke=\"#2b2520\" stroke-width=\"5\" stroke-linecap=\"round\"><path d=\"M0 0V-15M0 0L13 8M0 0L-13 8\"/></g><circle r=\"4\" fill=\"#b8502a\"/></g><rect x=\"98\" y=\"38\" width=\"13\" height=\"22\" rx=\"2.5\" fill=\"#2b2520\"/><rect x=\"100\" y=\"41\" width=\"9\" height=\"15\" fill=\"#7fd6a4\"/><g fill=\"#7c9a5f\"><path d=\"M286 92l18-52 18 52zM318 92l14-40 14 40z\"/></g>",
    "vb": "0 0 358 168"
   },
   {
    "name": "The backyard creek",
    "lines": [
     "<b>The machine:</b> one wheel or turbine where the water drops.",
     "<b>Makes:</b> about 10,000 watts if the creek is good. Enough for a large home.",
     "<b>Hard part:</b> you need the right creek, permits, and a plan for ice and floods."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#dbe7e4\"/><path d=\"M0 60h170v10q26 4 30 30t26 34h132v34H0z\" fill=\"#5fa9c9\"/><path d=\"M0 72h160q28 6 34 34t28 40v22H0z\" fill=\"#b08a5c\"/><path d=\"M168 62q30 4 34 32t26 42\" stroke=\"#cfe8f2\" stroke-width=\"5\" fill=\"none\"/><path d=\"M262 60l42-30 42 30z\" fill=\"#a65a3a\"/><rect x=\"270\" y=\"60\" width=\"68\" height=\"50\" fill=\"#efe3cf\"/><rect x=\"282\" y=\"72\" width=\"16\" height=\"16\" fill=\"#ffd87a\"/><rect x=\"312\" y=\"78\" width=\"15\" height=\"32\" fill=\"#8c6a45\"/><path d=\"M256 110h102v10H256z\" fill=\"#9fb57f\"/><g transform=\"translate(222 104)\"><g stroke=\"#6f5030\" stroke-width=\"6\"><path d=\"M0 0L0 -44\" transform=\"rotate(0)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(45)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(90)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(135)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(180)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(225)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(270)\"/><path d=\"M0 0L0 -44\" transform=\"rotate(315)\"/></g><g fill=\"#6f5030\"><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(0)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(45)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(90)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(135)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(180)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(225)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(270)\"/><rect x=\"-9\" y=\"-52\" width=\"18\" height=\"10\" transform=\"rotate(315)\"/></g><circle r=\"44\" fill=\"none\" stroke=\"#6f5030\" stroke-width=\"5\"/><circle r=\"7\" fill=\"#2b2520\"/></g><use href=\"#p\" x=\"297\" y=\"66\" width=\"17\" height=\"44\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "A real power company",
    "lines": [
     "<b>In Indiana:</b> the Norway and Oakdale dams near Monticello, running since 1923 and 1925.",
     "<b>Makes:</b> 16.4 million watts together.",
     "<b>Hard part:</b> keeping an old dam safe in a big flood."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#cfe3ea\"/><path d=\"M0 52h150v116H0z\" fill=\"#3f86a8\"/><path d=\"M196 122h162v46H196z\" fill=\"#5fa9c9\"/><path d=\"M150 40h26l34 94v34h-60z\" fill=\"#cfc8ba\"/><path d=\"M150 40h26v10h-26z\" fill=\"#b3ab9b\"/><g stroke=\"#e9f5fa\" stroke-width=\"7\" stroke-linecap=\"round\"><path d=\"M180 58l28 74M192 58l26 72\"/></g><rect x=\"232\" y=\"82\" width=\"104\" height=\"44\" fill=\"#a65a3a\"/><rect x=\"228\" y=\"76\" width=\"112\" height=\"8\" fill=\"#6e3a24\"/><g fill=\"#ffd87a\"><rect x=\"242\" y=\"92\" width=\"12\" height=\"20\"/><rect x=\"262\" y=\"92\" width=\"12\" height=\"20\"/><rect x=\"282\" y=\"92\" width=\"12\" height=\"20\"/><rect x=\"302\" y=\"92\" width=\"12\" height=\"20\"/></g><g stroke=\"#5b5046\" stroke-width=\"2.4\" fill=\"none\"><path d=\"M346 76V24M336 32h20M338 42h16\"/></g><path d=\"M0 52h150\" stroke=\"#e9f5fa\" stroke-width=\"2.4\"/><use href=\"#p\" x=\"156\" y=\"14\" width=\"10.5\" height=\"26\"/>",
    "vb": "0 0 358 168"
   },
   {
    "name": "The biggest in the US",
    "lines": [
     "<b>Grand Coulee Dam,</b> Washington State.",
     "<b>Makes:</b> 6.8 billion watts.",
     "<b>Hard part:</b> it changes a whole river. Salmon can't swim past it."
    ],
    "scene": "<rect width=\"358\" height=\"168\" fill=\"#bcd9e6\"/><path d=\"M0 74L46 40l54 26 60-34 62 30 58-30 78 40v32H0z\" fill=\"#b59a76\"/><path d=\"M0 74h358v16H0z\" fill=\"#3f86a8\"/><path d=\"M14 82h330l12 62H2z\" fill=\"#d9d4c8\"/><path d=\"M14 82h330v5H14z\" fill=\"#b9b3a5\"/><g fill=\"#f3fafc\" opacity=\".92\"><path d=\"M120 88h118l8 56H112z\"/></g><g stroke=\"#d9d4c8\" stroke-width=\"2.4\"><path d=\"M136 88l-3 56M154 88l-2 56M172 88l-1 56M190 88l1 56M208 88l2 56M224 88l4 56\"/></g><rect x=\"22\" y=\"122\" width=\"78\" height=\"22\" fill=\"#b9b3a5\"/><rect x=\"258\" y=\"122\" width=\"82\" height=\"22\" fill=\"#b9b3a5\"/><g fill=\"#6e6a60\"><rect x=\"28\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"42\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"56\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"70\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"84\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"266\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"280\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"294\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"308\" y=\"128\" width=\"8\" height=\"10\"/><rect x=\"322\" y=\"128\" width=\"8\" height=\"10\"/></g><rect y=\"144\" width=\"358\" height=\"24\" fill=\"#5fa9c9\"/><g stroke=\"#b8502a\" fill=\"#b8502a\"><circle cx=\"178\" cy=\"79\" r=\"1.3\" stroke=\"none\"/><path d=\"M178 76V58\" stroke-width=\"1.6\"/></g><text x=\"184\" y=\"62\" font-size=\"12.5\" font-weight=\"800\" fill=\"#7a2f12\" font-family=\"system-ui,Segoe UI,sans-serif\">a person</text>",
    "vb": "0 0 358 168"
   }
  ],
  "have": [
   {
    "s": 1,
    "t": "I have a small wheel or turbine that spins in water"
   },
   {
    "s": 1,
    "t": "I made it light or charge something"
   },
   {
    "s": 2,
    "t": "I can use land with a creek that drops"
   },
   {
    "s": 2,
    "t": "I measured the drop and the gallons a minute"
   },
   {
    "s": 2,
    "t": "I have the permits"
   },
   {
    "s": 2,
    "t": "It powers something in my home"
   },
   {
    "s": 3,
    "t": "I sell power"
   },
   {
    "s": 3,
    "t": "I have a license to run a dam"
   },
   {
    "s": 3,
    "t": "I have a crew"
   },
   {
    "s": 4,
    "t": "I run one of the biggest dams in the country"
   }
  ],
  "between": [
   [
    "Find a creek that really drops, and ask whose land it is.",
    "Measure it. Feet it falls × gallons a minute ÷ 10 = watts.",
    "Ask the state about permits before you touch the water.",
    "Build a small wheel first and see how many watts you really get."
   ],
   [
    "Find out if your local power company will buy your extra.",
    "Get the federal license bigger projects need.",
    "Hire engineers and a crew.",
    "Plan for floods before you plan for power."
   ],
   [
    "Years of studies and public hearings.",
    "Billions of dollars, usually from a government.",
    "Work with everyone the river touches: towns, farms, tribes and fish.",
    "Build the lines that carry power to where people live."
   ]
  ],
  "end": [
   "Same three pieces at every size.",
   "What grows is how much water falls, and how far."
  ],
  "src": "WaterLily: maker figures reported by EEPower. 10 kilowatts and the watts rule: US Department of Energy. Norway and Oakdale: NIPSCO, State of Indiana, FERC. Grand Coulee: US Bureau of Reclamation; salmon: Northwest Power and Conservation Council."
 }
];
