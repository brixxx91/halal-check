/* Curated list, checked Dec 2026. Each entry names its source. */
var S={
  hs:["HalalSpy fast food guide (third-party)","https://halalspy.com/halal-restaurants/fast-food/"],
  bk:["HalalSpy Burger King guide (third-party)","https://halalspy.com/halal-restaurants/fast-food/burger-king/"],
  ahf:["American Halal Foundation explainer","https://halalfoundation.org/is-chick-fil-a-halal/"],
  zb:["Zabihah chain page","https://www.zabihah.com/chains/e5ca3817-74e6-40b4-acf7-0e6685bfa73c/the-halal-guys"],
  wp:["Wikipedia: Saffron Road","https://en.wikipedia.org/wiki/Saffron_Road"],
  wm:["HalalSpy Walmart guide (third-party)","https://halalspy.com/halal-grocery/supermarkets/walmart-halal/"],
  al:["HalalSpy ALDI guide (third-party)","https://halalspy.com/halal-grocery/supermarkets/aldi-halal/"],
  sc:["Sam's Club product listing","https://www.samsclub.com/s/crescent+chicken"],
  dvmo:["Dave's Hot Chicken Missouri page (official)","https://restaurants.daveshotchicken.com/mo/"],
  hwd:["Halal Watch: Dave's Hot Chicken (Nov 2026)","https://halalwatch.us/is-daves-hot-chicken-halal"],
  hw:["HalalWatch: products that are not halal","https://halalwatch.us/8-products-you-didn-t-know-were-not-halal"],
  none:["No reliable source found yet","https://www.google.com/search?q=halal"]
};
var L={cert:"Certified",claim:"Halal claim",some:"Some locations",no:"Not certified (US)",unk:"Unknown"};
/* cert = a named certifier backs it. claim = the business says halal but names no certifier.
   r = regional overrides by US state code: {MO:{st,d,s}}. Shown first when that state is selected. */
var K={fast:"Fast food chain",rest:"Restaurant chain",prod:"Grocery product",store:"Grocery store"};
var no=(n,s,d,a)=>({n,k:"fast",st:"no",s:s||"hs",d:d||"No halal certification at US locations, per source.",a:a||""});
var D=[
  {n:"The Halal Guys",k:"rest",st:"claim",s:"zb",d:"Management states the chicken and beef gyro use halal-certified meat, but no certifier is named in the source. Confirm at your location.",a:"halal guys"},
  {n:"Saffron Road",k:"prod",st:"cert",s:"wm",d:"Frozen meals and chickpea snacks, certified by IFANCA per source. Sold at Walmart.",a:"frozen meals chickpea snacks"},
  {n:"Crescent Foods",k:"prod",st:"cert",s:"wm",d:"Hand-cut halal chicken, certified by HMS (Shariah Board of America) per source. Sold at Walmart and Sam's Club.",a:"chicken halal chicken breast"},
  {n:"Midamar",k:"prod",st:"cert",s:"wm",d:"Halal beef and chicken, certified by Islamic Services of America (ISA) per source. Sold at Walmart.",a:"beef chicken"},
  {n:"Al Safa",k:"prod",st:"cert",s:"wm",d:"Frozen samosas, nuggets and kebabs, certified by ISNA Canada per source. Sold at Walmart.",a:"alsafa samosa nuggets kebab"},
  {n:"Zabiha Halal",k:"prod",st:"cert",s:"wm",d:"Lamb cuts with the brand's own certification; certifier not named in source. Sold at Walmart.",a:"lamb"},
  {n:"Walmart",k:"store",st:"some",s:"wm",d:"No store-wide certification. Carries certified brands such as Crescent Foods, Midamar, Saffron Road, Al Safa and Zabiha Halal; selection varies by store.",a:"great value"},
  {n:"Sam's Club",k:"store",st:"some",s:"sc",d:"No store-wide certification. Sells Crescent Foods halal chicken (frozen breasts, curated boxes); check stock at your club.",a:"sams members mark"},
  {n:"ALDI",k:"store",st:"no",s:"al",d:"No halal-certified fresh meat and no ALDI halal program in the US, per source. Some stores may carry third-party certified packaged brands.",a:"aldi"},
  {n:"Trader Joe's",k:"store",st:"unk",s:"none",d:"No store-wide halal certification found. Many products are kosher or vegetarian, which is not the same as halal certified: check each package for a certifier mark.",a:"traderjoes tj"},
  {n:"Schnucks",k:"store",st:"unk",s:"none",d:"No published halal certification found for its meat department. Ask the meat counter, and look for certified brands like Crescent Foods.",a:""},
  {n:"Dierbergs",k:"store",st:"unk",s:"none",d:"No published halal certification found for its meat department. Ask the meat counter, and look for certified brands like Crescent Foods.",a:""},
  {n:"Marshmallows (Jet-Puffed, Campfire, Kroger)",k:"prod",st:"no",s:"hw",d:"Not certified; made with pork gelatin, per source.",a:"marshmallow gelatin"},
  {n:"Jell-O",k:"prod",st:"no",s:"hw",d:"Not certified; uses animal gelatin, typically pork or beef, per source.",a:"jello gelatin"},
  {n:"Starburst (US)",k:"prod",st:"no",s:"hw",d:"Not certified; US version contains gelatin, per source. UK-made Starburst is vegetarian.",a:"starburst gelatin candy"},
  {n:"Kellogg's Frosted Mini-Wheats",k:"prod",st:"no",s:"hw",d:"Not certified; contains beef gelatin, per source. Pop-Tarts and Rice Krispies Treats also listed with gelatin.",a:"kelloggs mini wheats pop tarts rice krispies"},
  {n:"Altoids (original sugared)",k:"prod",st:"no",s:"hw",d:"Not certified; contains pork gelatin, per source.",a:"altoids mints"},
  {n:"Pillsbury Pie Crust",k:"prod",st:"no",s:"hw",d:"Not certified; contains lard, per source.",a:"pie crust lard"},
  {n:"Dave's Hot Chicken",k:"fast",st:"claim",s:"hwd",d:"Dave's own US restaurant pages say they serve halal chicken. No certifier is named, and the claim covers the chicken, not every item. An earlier third-party guide (HalalSpy, Mar 2026) said there was no chain-wide certification.",a:"daves dave",
   r:{MO:{st:"claim",s:"dvmo",d:"Dave's official Missouri page says \"our Missouri restaurants serve halal chicken\" (Chesterfield, Des Peres, Florissant, Kansas City, Lee's Summit, Wentzville). No certifier is named."}}},
  {n:"Chick-fil-A",k:"fast",st:"no",s:"ahf",d:"US locations are not halal certified and the chain does not claim halal poultry.",a:"chickfila chick fil a"},
  {n:"KFC",k:"fast",st:"no",s:"hs",d:"US KFC makes no corporate halal claim. Some other countries (e.g. UK) differ.",a:"kentucky fried chicken"},
  no("Burger King","bk","Not halal in the USA or Canada, per source. Some other countries differ.","bk"),
  no("McDonald's",0,"No McDonald's in the USA is halal certified, per source.","mcdonalds mcd"),
  no("Arby's",0,0,"arbys"),no("Bojangles"),no("Chipotle"),no("Culver's",0,0,"culvers"),
  no("El Pollo Loco"),no("Five Guys"),no("In-N-Out",0,0,"in n out innout"),no("Jack in the Box"),
  no("Jollibee"),no("Krispy Krunchy Chicken"),no("Panda Express"),no("Panera Bread",0,0,"panera"),
  no("Popeyes"),no("Shake Shack"),no("Sonic Drive-In",0,0,"sonic"),
  no("Subway",0,"No halal-certified Subway locations in the USA, per source."),
  no("Taco Bell"),no("Wendy's",0,0,"wendys"),no("Whataburger"),
  no("Wingstop",0,"Not certified in the USA, per source. UK Wingstop differs."),
  no("Zaxby's",0,0,"zaxbys"),
  {n:"Cava",k:"rest",st:"no",s:"hs",d:"Not halal certified at any US location, per source.",a:""}
];
