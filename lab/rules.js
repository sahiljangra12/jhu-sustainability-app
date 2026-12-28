/* Sorting rules for Johns Hopkins buildings. One versioned list with the official page behind each rule.
   It answers only when a source settles the question. Otherwise it asks one short question or says it does not know. */
(function (root, make) { const m = make(); if (typeof module !== "undefined" && module.exports) module.exports = m; else root.GJRules = m; })(typeof self !== "undefined" ? self : this, function () {
  const VERSION = "2026.12-1", CHECKED = "2026-12-28";
  const SRC = {
    ocs: { t: "Recycle properly", by: "JHU Office of Climate and Sustainability", url: "https://sustainability.jhu.edu/engage/live-sustainably/recycle-properly/" },
    hall: { t: "Sustainable practices, residence halls", by: "JHU Student Affairs", url: "https://studentaffairs.jhu.edu/on-campus-living/living-at-hopkins/residence-halls/sustainable-practices/" },
    std: { t: "Waste Infrastructure Standards, December 2026", by: "Johns Hopkins University", url: "https://sustainability.jhu.edu/wp-content/uploads/2026/12/Waste-Infrastructure-Standards_2026.pdf" },
    hub19: { t: "Important recycling updates, October 2019", by: "Johns Hopkins Hub", url: "https://hub.jhu.edu/announcements/2019/10/21/important-recycling-updates/" },
    labs: { t: "Guidance for recycling materials in laboratories", by: "JHU Office of Climate and Sustainability", url: "https://sustainability.jhu.edu/wp-content/uploads/2022/12/Guidance-Document-for-Recycling-Materials-in-Laboratories-Final.pdf" }
  };
  /* rec: how recycling is collected. The Office lists Homewood as dual stream; Student Affairs says its housing buildings use one mixed bin. */
  const CTX = {
    "hw-res": { campus: "hw", name: "Homewood residence hall", rec: "single", src: "hall" }, "hw-acad": { campus: "hw", name: "Homewood academic building", rec: "dual", src: "ocs" }, "hw-dine": { campus: "hw", name: "Homewood dining area", rec: "dual", src: "ocs" }, "hw-lab": { campus: "hw", name: "Homewood laboratory", rec: "dual", src: "ocs", lab: 1 },
    med: { campus: "med", name: "School of Medicine", rec: "dual", src: "ocs" }, kes: { campus: "kes", name: "Keswick", rec: "dual", src: "ocs" }, mtw: { campus: "mtw", name: "Mt. Washington", rec: "dual", src: "ocs" },
    sph: { campus: "sph", name: "Bloomberg School of Public Health", rec: "single", src: "ocs" }, nur: { campus: "nur", name: "School of Nursing", rec: "single", src: "ocs" }, pea: { campus: "pea", name: "Peabody", rec: "single", src: "ocs" }, dc: { campus: "dc", name: "Washington, D.C.", rec: "single", src: "ocs" }, apl: { campus: "apl", name: "APL", rec: "single", src: "ocs" }, eas: { campus: "eas", name: "Eastern", rec: "single", src: "ocs" }
  };
  const HW = ["hw-res", "hw-acad", "hw-dine", "hw-lab"];
  const STREAM = {
    paper: ["Paper recycling", "blue", "recycle"], cont: ["Bottles and cans recycling", "blue", "recycle"], mixed: ["Mixed recycling", "blue", "recycle"], compost: ["Compost", "green", "compost"], trash: ["Trash", "gray", "trash"],
    special: ["Special collection", "", "special"], hazard: ["Not a bin item. Ask Health, Safety and Environment", "", "special"], unknown: ["No confirmed rule", "", "special"]
  };
  const rec = k => c => ({ s: c.rec === "single" ? "mixed" : k });
  const comp = c => ({ s: "compost", say: c.campus === "pea" ? "Peabody has compost bins only in the dining hall. Elsewhere there, use trash." : "" });
  const trash = say => () => ({ s: "trash", say });
  const wrapper = c => c === CTX["hw-res"] ? { s: "special", say: "Put it in the TerraCycle bin in the residence hall lobby. If you cannot get there, use trash. Never recycling." } : c.campus === "hw" ? { s: "trash", say: "Trash. Homewood also collects wrappers for TerraCycle by work order." } : { s: "trash", say: "Trash. TerraCycle collection is listed for Homewood only." };
  const elec = c => c === CTX["hw-res"] ? { s: "special", say: "Use the electronics bin in the residence hall lobby. Erase your data first." } : { s: "special", say: "Every campus recycles electronics. Contact your division’s Facilities office." };
  const R = (id, name, alt, made, prep, out, src, conf, more) => ({ id, name, alt, made, prep, out, src, conf, checked: CHECKED, ...more });
  const RULES = [
    R("food", "Food scraps", "banana peel,bananna peel,apple core,fruit,vegetables,bread,rice,pasta,grains,meat,bones,cheese,dairy,egg shell,coffee grounds,tea leaves,leftovers,food", "Food", "Take off stickers and packaging.", comp, ["ocs"], "high"),
    R("sticker", "Produce sticker", "fruit sticker,fruit label", "Plastic film and glue", "Peel it off before composting the fruit.", trash("Trash. A sticker spoils compost."), ["ocs"], "high"),
    R("foodpaper", "Napkins, paper plates and paper food containers", "paper napkin,napkin,paper plate,plate,fiber bowl,fiber container,to-go box,hopkins dining to-go box,takeout box,takeaway box,food tray", "Food paper", "Food can stay on.", comp, ["ocs"], "high"),
    R("papertowel", "Paper towel", "paper towels,hand towel", "Paper", "Only with no cleaning chemicals on it.", comp, ["ocs"], "medium", { limit: "The JHU list names napkins, not towels. Follow the sign on the bin, especially in restrooms." }),
    R("cup-paper", "Paper coffee cup", "coffee cup,cofee cup,coffee cup (paper),hot cup,paper cup,disposable cup,starbucks cup", "Paper with a thin lining", "Empty the drink. Take off the lid and check it separately.", comp, ["ocs"], "high"),
    R("lid", "Cup lid", "lid,coffee lid,coffee cup lid,plastic lid,lids", "Several plastics", "Look for a number or the word compostable.", null, ["ocs"], "high", { ask: { q: "What is marked on the lid?", o: [["Compostable, PLA or 7", "pla"], ["Any other number, or nothing", "plastic36"]] } }),
    R("cup-cold", "Plastic cold cup", "plastic cup,iced coffee cup,smoothie cup,cold cup,clear cup", "PLA, PET or polypropylene", "Empty it first.", null, ["ocs", "hub19"], "high", { ask: { q: "What is marked on the cup?", o: [["Compostable, PLA or 7", "pla"], ["Any other number, or nothing", "nonbottle"]] } }),
    R("pla", "Compostable plastic", "pla,compostable plastic,compostable cup,compostable cutlery,compostable cutlery (pla),compostable fork,compostable lid,bioplastic,number 7 pla", "Plant-based plastic marked compostable, PLA or 7", "Check for the mark. The word biodegradable alone is not enough.", comp, ["ocs"], "high"),
    R("pizza", "Pizza box", "pizza,greasy cardboard,greasy box", "Food-soiled cardboard", "Food can stay on. Take out plastic pieces.", comp, ["ocs"], "high"),
    R("paper", "Clean paper", "office paper,paper,envelope,newspaper,magazine,notebook paper,mail,notes,book,books", "Paper. Staples and clips can stay", "Clean and dry.", rec("paper"), ["ocs", "hall"], "high"),
    R("cardboard", "Clean cardboard", "cardboard box,cardboard,amazon box,shipping box,cereal box,cereal box (paperboard),paperboard,shoe box", "Cardboard or paperboard", "Empty it and flatten it. Clean and dry only.", rec("paper"), ["ocs", "hall"], "high"),
    R("can", "Metal can", "aluminum can,aluminium can,soda can,beer can,steel food can,tin can,steel can,can", "Aluminum or steel", "Empty and rinse.", rec("cont"), ["ocs", "hall"], "high"),
    R("foil", "Clean foil", "aluminum foil,aluminium foil,tin foil,foil", "Aluminum", "Clean only. Food-covered foil is trash.", rec("cont"), ["hall", "ocs"], "medium", { limit: "Student Affairs names clean foil. The Office’s page says aluminum items." }),
    R("bottle12", "Plastic bottle or jug marked 1 or 2", "plastic water bottle (#1),water bottle,plastic bottle,soda bottle,milk jug (#2),milk jug,detergent bottle,plastic jug,shampoo bottle", "PET (1) or HDPE (2)", "Empty and rinse.", rec("cont"), ["ocs", "hall"], "high"),
    R("nonbottle", "Plastic marked 1 or 2 that is not a bottle or jug", "clamshell,plastic clamshell,berry box,salad box,plastic salad container", "PET or HDPE", "", trash("Trash. JHU accepts numbers 1 and 2 only as bottles and jugs."), ["hub19", "ocs"], "medium", { limit: "The clearest wording is from 2019. The current page still says bottles and jugs." }),
    R("plastic36", "Plastic container marked 3 to 6", "yogurt cup,yoghurt cup,plastic container,plastic tub,number 5 plastic,plastic fork,plastic spoon,plastic cutlery,straw,plastic straw,k-cup,keurig cup", "PVC, LDPE, polypropylene or polystyrene", "", trash("Trash. Numbers 3 to 6 are not accepted."), ["ocs", "hall"], "high"),
    R("bag", "Plastic bag", "plastic bags,grocery bag,shopping bag,trash bag,bin liner,ziploc,zip bag", "Plastic film", "Empty your recycling out of the bag first.", trash("Trash. Bags are not accepted in recycling."), ["ocs"], "high"),
    R("film", "Plastic wrap and film", "plastic wrap,plastic film,cling film,saran wrap,bubble wrap,air pillow,shrink wrap,packaging film", "Plastic film", "", trash("Trash. Film is not accepted in recycling."), ["ocs"], "high"),
    R("glass", "Glass bottle or jar", "glass,glass bottle,glass jar,wine bottle,beer bottle,jam jar", "Container glass", "Empty and rinse.", c => c === CTX["hw-acad"] || c === CTX["hw-lab"] ? { s: "cont", say: c.lab ? "Clean, uncontaminated bottles only. Reagent bottles and labware follow the lab rules." : "Homewood academic buildings accept glass bottles and jars." } : { s: "trash", say: "Trash here. JHU accepts glass only in Homewood academic buildings." }, ["ocs", "hub19"], "high"),
    R("brokenglass", "Broken glass", "broken bottle,sharp glass,broken mug,ceramic,mug", "Glass or ceramic", "Do not reach into a bin for it.", () => ({ s: "unknown", say: "Do not put loose broken glass in a bin. Ask the building’s custodial or Facilities staff how to hand it over." }), ["std"], "low", { limit: "No JHU page we found covers broken glass outside labs." }),
    R("foam", "Foam (polystyrene, 6)", "styrofoam,styrofoam cup,stirofoam,foam cup,foam box,packing foam,polystyrene", "Expanded polystyrene", "", c => c.campus === "hw" ? { s: "trash", say: "Trash. Clean foam blocks can be collected at Homewood if someone files a work order." } : { s: "trash", say: "Trash. The separate foam collection is at Homewood only." }, ["ocs"], "high"),
    R("wrapper", "Chip bag or snack wrapper", "chip bag,chips bag,crisp packet,candy wrapper,snack wrapper,granola bar wrapper", "Plastic and foil layers", "Empty it.", wrapper, ["hall", "ocs"], "high"),
    R("pen", "Pen, marker, toothbrush or cosmetics tube", "pen,marker,pen or marker,highlighter,toothbrush,toothpaste tube,cosmetics,deodorant", "Mixed plastic", "", wrapper, ["hall", "ocs"], "high"),
    R("ewaste", "Electronics and cords", "laptop,computer,phone,cell phone,phone charger or cable,charger,cable,cord,old monitor or printer,monitor,printer,printer cartridge,headphones,keyboard,e-waste,electronics,tablet", "Electronics", "Erase your data.", elec, ["ocs", "hall"], "high"),
    R("battery", "Battery", "batteries,aa battery,lithium battery,button cell,power bank,vape", "Battery cells", "Tape both ends. Sort by type into clear zip bags.", c => c === CTX["hw-res"] ? { s: "special", say: "Use the electronics bin in the residence hall lobby. Never put a battery in recycling, compost or trash." } : { s: "special", say: "Never put a battery in a regular bin. Ask your division’s Facilities office where to hand it over." }, ["hall", "ocs"], "medium", { limit: "Taping is a housing rule. The Office’s page does not cover batteries for other buildings." }),
    R("lab", "Laboratory plastic or glassware", "pipette tip box,pipette tip,petri dish,lab glassware,lab plastic,reagent bottle,gloves,nitrile gloves,labware", "Laboratory material", "Do not move it to a hallway bin.", () => ({ s: "hazard", say: "Follow your lab’s waste rules and ask your lab manager. Nothing used with chemicals or biological material goes in a hallway bin." }), ["labs", "std"], "medium"),
    R("hazard", "Chemicals, needles, medicine, paint or aerosols", "needle,syringe,sharps,medicine,pills,paint,aerosol can,spray can,chemical,solvent,bleach,oil,motor oil,light bulb,fluorescent bulb,thermometer", "Hazardous or regulated", "Stop. Leave it where it is safe.", () => ({ s: "hazard", say: "Do not put this in any bin and do not handle it. Tell building staff, or your lab manager in a lab." }), ["std"], "medium", { limit: "Confirm the right contact with JHU Health, Safety and Environment." }),
    R("mixed", "Packaging made of several materials", "mixed packaging,juice box,milk carton,carton,tetra pak,bubble mailer,padded envelope,sandwich wrap", "Paper, plastic and metal layers", "If the parts come apart, sort each one.", trash("Trash, unless the parts come apart cleanly."), ["ocs", "hall"], "medium", { limit: "Not named on JHU’s list. The housing rule is: when in doubt, throw it out." }),
    R("tissue", "Used tissue", "tissue,kleenex,wipes,wet wipe,mask,face mask", "Tissue or synthetic fiber", "", trash("Trash. It is not on JHU’s compost list."), ["hall"], "low", { limit: "Not named on JHU’s list. The housing rule is: when in doubt, throw it out." }),
    R("clothes", "Clothes and shoes", "clothing,shirt,shoes,textile,towel", "Textiles", "", () => ({ s: "special", say: "Give usable clothes away. Student groups run approved drives in residence halls. Worn-out textiles are trash." }), ["hall"], "medium")
  ];
  const by = Object.fromEntries(RULES.map(r => [r.id, r])), norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9#&+ -]/g, " ").replace(/\s+/g, " ").trim();
  const NAMES = RULES.flatMap(r => [r.name, ...r.alt.split(",")].map(n => [norm(n), r]));
  function near(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; }
  function find(text) {
    const q = norm(text); if (q.length < 2) return []; const uniq = L => [...new Set(L)];
    let hit = NAMES.filter(([n]) => n === q); if (hit.length) return uniq(hit.map(h => h[1]));
    const one = w => w.replace(/(es|s)$/, ""), Q = q.split(" ").filter(w => w.length > 1 && !["the", "of", "with", "for", "and", "my", "an"].includes(w)); if (!Q.length) return [];
    hit = NAMES.filter(([n]) => Q.every(w => n.split(/[ -]/).some(m => one(m) === one(w)))); if (hit.length) { const L = uniq(hit.map(h => h[1])); return L; }
    hit = NAMES.map(([n, r]) => [near(q, n), r, n]).filter(x => x[0] <= (q.length > 6 ? 2 : q.length > 3 ? 1 : 0)).sort((a, b) => a[0] - b[0]); if (hit.length) return uniq(hit.filter(x => x[0] === hit[0][0]).map(x => x[1]));
    if (q.length > 3) { hit = NAMES.filter(([n]) => n.includes(q)); if (hit.length) return uniq(hit.map(h => h[1])); }
    return [];
  }
  function apply(r, ctx) { const c = CTX[ctx], o = r.out(c), st = STREAM[o.s]; return { status: o.s === "unknown" ? "unknown" : "ok", id: r.id, name: r.name, stream: o.s, label: st[0], color: st[1], bin: st[2], say: o.say || "", prep: r.id === "glass" && o.s === "trash" ? "" : r.prep, made: r.made, conf: r.conf, limit: r.limit || "", place: c.name, sources: [...new Set([...r.src, ...(["mixed", "paper", "cont"].includes(o.s) ? [c.src] : [])])].map(k => SRC[k]), checked: r.checked, version: VERSION }; }
  /* place: a key of CTX, or "hw" when only the campus is known. pick: a rule id chosen after a question. */
  function classify(text, place, pick) {
    const L = pick ? [by[pick]].filter(Boolean) : find(text), ctxs = place === "hw" ? HW : CTX[place] ? [place] : null;
    if (!ctxs) return { status: "ask", q: "Which campus are you on?", o: Object.entries(CTX).map(([k, c]) => [c.name, null, k]) };
    if (!L.length) return { status: "unknown", name: String(text || "").trim(), label: STREAM.unknown[0], say: "JHU’s lists do not mention this item, so we will not guess. Follow the sign on the bin. JHU housing advice when unsure is the gray trash bin." };
    if (L.length > 1) return L.length > 6 ? { status: "ask", q: "Which one is closest?", o: L.slice(0, 6).map(r => [r.name, r.id]) } : { status: "ask", q: "Which one do you have?", o: L.map(r => [r.name, r.id]) };
    const r = L[0]; if (r.ask) return { status: "ask", q: r.ask.q, name: r.name, o: r.ask.o };
    const A = ctxs.map(k => [k, apply(r, k)]); if (A.some(a => a[1].stream !== A[0][1].stream || a[1].say !== A[0][1].say)) return { status: "ask", q: "What kind of building are you in?", name: r.name, o: A.map(a => [CTX[a[0]].name, r.id, a[0]]) };
    return A[0][1];
  }
  const CATS = { /* what auditors weigh as contaminants in a recycling sample, tied to a sorting rule */
    foodpaper: ["Cups, plates and food paper", "cup-paper"], food: ["Food and liquids", "food"], film: ["Plastic bags and film", "bag"], plastic36: ["Plastic containers marked 3 to 6", "plastic36"], glass: ["Glass", "glass"], foam: ["Foam", "foam"], wrapper: ["Snack wrappers", "wrapper"], ewaste: ["Electronics and batteries", "battery"], other: ["Other items", null]
  };
  const CONFLICTS = [
    ["Recycling bin color", "Student Affairs says residence halls use a green recycling bin. The December 2026 standards make recycling blue and compost green.", "Read the label on the bin, not the color. Confirm the color at each station when it is registered."],
    ["Recycling in Homewood housing", "The Office lists Homewood as dual stream. Student Affairs says housing buildings use one mixed recycling bin.", "We use mixed recycling in residence halls and separate bins in academic buildings."],
    ["Trash label", "The Office’s page labels gray bins “Incinerate” and also mentions landfill.", "We say trash and name the bin color."],
    ["Glass", "Glass is accepted only in Homewood academic buildings. An older version of this app said other campuses recycle it.", "Corrected in version 3."]
  ];
  return { VERSION, CHECKED, SRC, CTX, STREAM, RULES, CATS, CONFLICTS, by, find, classify, apply };
});
