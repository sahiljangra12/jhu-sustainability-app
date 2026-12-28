/* Green Jays app */
{
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=0)=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const C=window.GREENJAY_CONFIG||{},GJ=window.GJ,MIN=C.MIN_PARTICIPANTS||3;
const jget=async(u,ms=12000)=>{const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms);try{const r=await fetch(u,{signal:ac.signal,cache:'no-cache'});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}};
const PREF_KEY='greenjay.prefs';let P={loc:false,tod:true,calm:false,hap:true,text:0};try{Object.assign(P,JSON.parse(localStorage.getItem(PREF_KEY)||'{}'))}catch(e){}
function savePrefs(){try{localStorage.setItem(PREF_KEY,JSON.stringify(P))}catch(e){}}
try{const v=k=>JSON.parse(localStorage.getItem(k)||'null');if(v('bjb-text')&&v('bjb-text')!=='normal'&&!P.text)P.text=1;if(v('bjb-contrast')&&P.hc==null)P.hc=true;if(v('bjb-text')!==null||v('bjb-contrast')!==null){localStorage.removeItem('bjb-text');localStorage.removeItem('bjb-contrast');savePrefs()}}catch(e){}
document.documentElement.classList.toggle('hc',!!P.hc);document.documentElement.classList.toggle('big',!!P.text);
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||P.calm;
function buzz(ms){if(P.hap&&navigator.vibrate)try{navigator.vibrate(ms||8)}catch(e){}}

/* ---------- toast + confetti ---------- */
let tt;function toast(m,act){const t=$('#toast');t.textContent=m;if(act){const b=document.createElement('button');b.type='button';b.textContent=act[0];b.addEventListener('click',()=>{t.classList.remove('show');act[1]()});t.append(b)}t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),act?6500:2600)}
function confetti(){if(reduce)return;const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const cols=['#5fe09a','#f5cf3a','#8cc4f2','#ffffff'];
 const P=Array.from({length:120},()=>({x:innerWidth/2,y:innerHeight*.55,vx:(Math.random()-.5)*14,vy:-Math.random()*15-5,r:Math.random()*6+3,c:cols[Math.random()*4|0],a:Math.random()*6}));let f=0;
 (function step(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;p.a+=.15;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});if(++f<110)requestAnimationFrame(step);else x.clearRect(0,0,c.width,c.height)})()}

/* ---------- photography (Wikimedia Commons, chris.rycroft) ---------- */
const FP=(f,w=1920)=>f.startsWith('campus/')?f+(w>1300?'-1600':'-800')+'.webp':'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(f)+'?width='+w;
const PPH={review:'campus/photos/gilman-tower',pilot:'campus/photos/decker',station:'campus/photos/levering',campus:'campus/photos/quad-spring',classes:'campus/photos/gilman-tower',shuttles:'campus/photos/penn',food:'campus/photos/levering',whatson:'campus/photos/shriver',health:'campus/photos/north-gate',services:'campus/photos/maryland',places:'campus/photos/decker',safety:'campus/photos/quad-dusk',howto:'campus/photos/peabody-library',live:'Panorama_of_the_Keyser_Quad_from_the_steps_of_Gilman_Hall.jpg',buildings:'Panorama_of_buildings_on_the_Decker_Quad.jpg',tracker:'Gilman_Hall_and_the_Keyser_Quad.jpg',reports:'Clark_Hall_on_the_Decker_Quad.jpg',footprint:'Gilman_Hall_on_Keyser_Quad.jpg',waste:'Clark_Hall_on_the_Decker_Quad.jpg',guide:'Gilman_Hall_and_the_Keyser_Quad.jpg',office:'Gilman_Hall_on_Keyser_Quad.jpg',involved:'Panorama_of_the_Keyser_Quad_from_the_steps_of_Gilman_Hall.jpg'};
function wireImg(im){if(!im)return;const ok=()=>im.classList.add('ok');im.addEventListener('load',ok);im.addEventListener('error',()=>{im.style.display='none'});if(im.complete&&im.naturalWidth)ok()}
$$('.hero1 img,.feat img').forEach(wireImg);
const pImg=$('#pheroImg');wireImg(pImg);
const bgP=$('#bgPhoto');wireImg(bgP);
function setBg(h){const f=PPH[h]||'Gilman_Hall_on_Keyser_Quad.jpg';if(!bgP||bgP.dataset.f===f)return;bgP.dataset.f=f;bgP.classList.remove('ok');bgP.src=FP(f,innerWidth>1000?2400:1280)}
const abImg=$('#appBanImg');wireImg(abImg);
function setPageImg(h){setBg(h);if(abImg&&PPH[h]&&abImg.dataset.f!==PPH[h]){abImg.dataset.f=PPH[h];abImg.classList.remove('ok');abImg.style.display='';abImg.src=FP(PPH[h],innerWidth>760?1400:1280)}{const pg=PAGES[h];const sb=$('#appBanSub');if(sb&&pg)sb.textContent=pg[2]}const f=PPH[h];if(!f||!pImg)return;const u=FP(f);if(pImg.dataset.f===f)return;pImg.dataset.f=f;pImg.classList.remove('ok');pImg.style.display='';pImg.src=u}
/* nav: solid on scroll, burger menu */
const navEl=$('#nav');function navState(){navEl.classList.toggle('solid',scrollY>40||current!=='home'&&scrollY>10)}addEventListener('scroll',navState,{passive:true});
const burger=$('#burger'),menu=$('#menu');
function setMenu(open){menu.hidden=!open;burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',open?'Close menu':'Open menu');document.body.style.overflow=open?'hidden':''}
burger.addEventListener('click',()=>setMenu(menu.hidden));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)setMenu(false)});
/* hero text + count-up */
const goIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go');goIO.unobserve(e.target)}}),{threshold:.25}):null;
$$('.h1in,.fin').forEach(el=>goIO?goIO.observe(el):el.classList.add('go'));
function countUp(el){const to=+el.dataset.to,dec=+(el.dataset.dec||0),suf=el.dataset.suf||'';if(reduce){el.textContent=to.toFixed(dec)+suf;return}const t0=performance.now(),D=1600;(function f(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=(to*e).toFixed(dec)+suf;if(k<1)requestAnimationFrame(f)})(t0)}
const cIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){countUp(e.target);cIO.unobserve(e.target)}}),{threshold:.5}):null;
$$('.cnt').forEach(el=>cIO?cIO.observe(el):0);

/* ---------- reveal ---------- */
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -4% 0px'}):null;
function reveal(scope){scope.querySelectorAll('.rv:not(.in)').forEach(el=>io?io.observe(el):el.classList.add('in'))}

/* ---------- static data ---------- */
const GOALS=[{v:74,c:'#8cc4f2',h:'Clean electricity',p:'Goal: 100% renewable electricity by 2030.'},{v:37,c:'#f5cf3a',h:'Waste diverted',p:'Goal: 50% kept out of landfill and incineration by 2030.'},{v:62,c:'#5fe09a',h:'Emissions cut since 2008',p:'24% since the 2022 baseline. Goal: net zero by 2040.'}];
const EM={market:{s2:63544.896,label:'market-based'},location:{s2:150602.41,label:'location-based'},s1:[['Stationary combustion (boilers, power plant)',45390.552],['Vehicles',3626.649],['Refrigerant and other leaks',2314.046]]};
const FOOD=[['Locally sourced (within 250 miles)',24,'g'],['Hyperlocal (within 25 miles)',7,'g'],['Spend meeting sustainability standards',16,'y'],['Locations composting in the kitchen',86,'']];
const ITEMS=[['banana peel','compost','Food scraps go in green.'],['apple core','compost','Food scraps go in green.'],['coffee grounds','compost','Food scraps go in green.'],['coffee cup (paper)','compost','Paper cups are food paper: compost, not recycling. Plastic lids: compost only if marked #7/PLA, otherwise trash.'],['paper napkin','compost','Food-soiled paper goes in compost.'],['paper plate','compost','Food paper goes in compost.'],['pizza box','compost',"Greasy food paper isn't accepted in recycling. JHU lists fiber food containers as compost."],['meat and bones','compost','Meat and dairy are accepted in JHU compost.'],['cheese and dairy','compost','Meat and dairy are accepted in JHU compost.'],['bread and rice','compost','Grains go in compost.'],['compostable cutlery (PLA)','compost','Compostable plastic marked #7 or PLA goes in compost.'],['Hopkins Dining to-go box','compost','Hopkins Dining to-go packaging is compostable.'],['fruit with sticker','compost','Peel the sticker off and trash it first; the fruit goes in compost.'],['office paper','recycle','Clean, empty paper.','paper'],['envelope','recycle','Envelopes are accepted.','paper'],['newspaper','recycle','Accepted.','paper'],['magazine','recycle','Accepted.','paper'],['book','recycle','Books are accepted.','paper'],['cardboard box','recycle','Flatten it. Clean and dry only.','paper'],['cereal box (paperboard)','recycle','Paperboard is accepted.','paper'],['aluminum can','recycle','Empty and rinse.','cont'],['steel food can','recycle','Empty and rinse.','cont'],['plastic water bottle (#1)','recycle','Empty it first.','cont'],['milk jug (#2)','recycle','Rinse it first.','cont'],['glass bottle','glass','','cont'],['chip bag','trash','','tc'],['candy wrapper','trash','','tc'],['plastic bag','trash','Plastic bags jam recycling machines. Trash.'],['plastic wrap','trash','Film plastic goes in trash.'],['produce sticker','trash','Stickers contaminate compost. Trash.'],['styrofoam cup','special','Not accepted in recycling or compost. At Homewood, Styrofoam #6 is collected separately by work order; elsewhere, trash.'],['pen or marker','special','TerraCycle at Homewood (work order); otherwise trash.'],['laptop','special','Electronics are recycled on all campuses. Contact your divisional Facilities office.'],['phone charger or cable','special','Cords are recycled as electronics. Contact your divisional Facilities office.'],['old monitor or printer','special','Recycled as electronics. Contact your divisional Facilities office.']];
const DUAL=['hw','kes','med','mtw'];
const CNAME={hw:'Homewood',med:'School of Medicine',sph:'Bloomberg School of Public Health',nur:'School of Nursing',pea:'Peabody',kes:'Keswick',mtw:'Mt. Washington',dc:'Washington, D.C.',apl:'APL',eas:'Eastern'};
const MEALS=[['beef','Beef',25],['lamb','Lamb',20],['cheese','Cheese',8.4],['pork','Pork',6.5],['chicken','Chicken',4.3],['eggs','Eggs',3.8],['fish','Farmed fish',3.5],['tofu','Tofu',1.6],['nuts','Nuts',0.8],['beans','Beans',0.65],['peas','Peas or lentils',0.4]];
const HABITS=[['cup','Reusable cup or bottle'],['compost','Composted food scraps'],['sort','Sorted my waste right'],['ffa','Free Food Alert pickup'],['lights','Lights and chargers off'],['used','Bought secondhand'],['bag','Brought my own bag'],['event','Went to a green event']];
const GROUPS=[["Students for Environmental Action", "hw", "Environmental advocacy on Homewood. Brought composting to Nolan's and the FFC, planted a pollinator garden and ran the Planet Runway fashion show.", "https://jhu.campusgroups.com/SEA/club_signup", "https://jhu.campusgroups.com/SEA/", "https://jhu.campusgroups.com/sea/events/"], ["Sustainable Hopkins Innovative Projects (SHIP)", "hw", "Students who find, promote and carry out sustainability projects at Johns Hopkins.", "https://jhu.campusgroups.com/club_signup?group_type=9999&search=Sustainable%20Hopkins%20Innovative%20Projects", "https://www.instagram.com/jhu.ship/", ""], ["GreenHacks", "hw", "Competitive ideation events that spark sustainable design solutions.", "https://jhu.campusgroups.com/club_signup?group_type=9999&search=GreenHacks", "https://www.greenhacksjhu.com/", ""], ["Hopkins Student Wind Energy Team", "hw", "Hands-on wind turbine design and testing, wind farm siting and campus education.", "https://jhu.campusgroups.com/HSWE/club_signup", "https://jhu.campusgroups.com/HSWE/", "https://jhu.campusgroups.com/hswe/events/"], ["Engineers Without Borders", "hw", "Environmentally and economically sustainable engineering projects with partner communities.", "https://jhu.campusgroups.com/club_signup?group_type=9999&search=Engineers%20Without%20Borders", "http://ewb.jhu.edu/", ""], ["Alternative Protein Project", "hw", "Building nutritious, sustainable, equitable and ethical food systems.", "https://jhu.campusgroups.com/club_signup?group_type=9999&search=Alternative%20Protein%20Project", "https://linktr.ee/jhualtprotein", ""], ["Planetary Health Action and Research Network", "hw", "Connects students across JHU to planetary health opportunities from the Institute for Planetary Health.", "https://jhu.campusgroups.com/PHARNet/club_signup", "https://jhu.campusgroups.com/PHARNet/", "https://jhu.campusgroups.com/pharnet/events/"], ["Terrarium Talk", "hw", "Terrarium making, plant care and soil microbes, with green displays around campus.", "https://jhu.campusgroups.com/TerrariumTalk/club_signup", "https://jhu.campusgroups.com/TerrariumTalk/", "https://jhu.campusgroups.com/terrariumtalk/events/"], ["SGA Health, Safety & Sustainability Committee", "hw", "Brings student interests to campus facilities and sustainability decisions.", "https://jhu.campusgroups.com/sga/health,-safety,-and-sustainability/", "https://jhu.campusgroups.com/sga/health,-safety,-and-sustainability/", ""], ["Experiential Education", "hw", "Outdoor trips that get you into nature and teach environmental stewardship.", "https://studentaffairs.jhu.edu/recreation/experiential-education/", "https://studentaffairs.jhu.edu/recreation/experiential-education/", ""], ["Environmental Health & Engineering Student Org", "sph", "For students, staff and faculty of the EHE department (members of the department only).", "https://jhu.campusgroups.com/EHESO/club_signup", "https://jhu.campusgroups.com/EHESO/", "https://jhu.campusgroups.com/eheso/events/"], ["One Health Student Group", "sph", "Links human, animal and environmental health across health professions.", "https://jhu.campusgroups.com/ohsg/club_signup", "https://jhu.campusgroups.com/ohsg/", "https://jhu.campusgroups.com/ohsg/events/"], ["Food Security Coalition", "sph", "Connects Bloomberg School students with food and basic-needs resources.", "https://jhu.campusgroups.com/FoodSecurityCoalition/club_signup", "https://jhu.campusgroups.com/FoodSecurityCoalition/", "https://jhu.campusgroups.com/foodsecuritycoalition/events/"], ["Planetary Health Interest Group", "med", "Advocacy, education and research on environmental and human health, and greener health care.", "https://jhu.campusgroups.com/PlanetHIG/club_signup", "https://jhu.campusgroups.com/PlanetHIG/", "https://jhu.campusgroups.com/planethig/events/"], ["Hopkins Medicine Gardening", "med", "Green spaces on the medical campus for wellness, stewardship and community.", "https://jhu.campusgroups.com/HMG/club_signup", "https://jhu.campusgroups.com/HMG/", "https://jhu.campusgroups.com/hmg/events/"], ["Hopkins Medicine Cycling", "med", "A cycling community for the medical campus.", "https://jhu.campusgroups.com/HMC/club_signup", "https://jhu.campusgroups.com/HMC/", "https://jhu.campusgroups.com/hmc/events/"], ["Energy and Environment Club at SAIS", "dc", "Panels, workshops and career programs on energy policy, sustainability and international relations.", "https://jhu.campusgroups.com/SAISEandE/club_signup", "https://jhu.campusgroups.com/SAISEandE/", "https://jhu.campusgroups.com/saiseande/events/"], ["Net Impact", "carey", "Events on socially and environmentally sustainable business at Carey.", "https://jhu.campusgroups.com/netimpact/club_signup", "https://jhu.campusgroups.com/netimpact/", "https://jhu.campusgroups.com/netimpact/events/"], ["Blue Jay's Perch Community Garden", "eas", "Learn and practice safe, sustainable food growing with neighbors at Eastern.", "https://jhu.campusgroups.com/BlueJP/club_signup", "https://jhu.campusgroups.com/BlueJP/", "https://jhu.campusgroups.com/bluejp/events/"], ["Office of Climate & Sustainability", "any", "Follow the Office on Hopkins Groups for event invites and volunteer calls.", "https://jhu.campusgroups.com/SUSTAIN/club_signup", "https://jhu.campusgroups.com/SUSTAIN/", "https://jhu.campusgroups.com/sustain/events/"], ["Sustainability Leadership Council", "any", "Advises the Provost on sustainability policy and programs.", "https://jhu.campusgroups.com/SLC/club_signup", "https://jhu.campusgroups.com/SLC/", "https://jhu.campusgroups.com/slc/events/"], ["Ralph O'Connor Sustainable Energy Institute", "any", "University-wide clean and renewable energy research and education.", "https://jhu.campusgroups.com/ROSEI/club_signup", "https://jhu.campusgroups.com/ROSEI/", "https://jhu.campusgroups.com/rosei/events/"], ["JHU PLAN chapter", "any", "Part of the Post-Landfill Action Network zero-waste movement; JHU members get PLAN Store discounts.", "mailto:sustainability@jhu.edu?subject=Joining%20the%20JHU%20PLAN%20chapter", "https://www.postlandfill.org/", ""]];
const OCAMP={hw:'Homewood',sph:'Public Health',med:'Medicine',dc:'SAIS · D.C.',carey:'Carey',eas:'Eastern',any:'All of JHU'};
const IMP=window.GJImpact,FAC=IMP.registry,CAR=FAC.travel.car.value;

/* ---------- shared state ---------- */
const D={buildings:[],covered:[],news:[],reports:{quarters:[]},totals:null,campus:null,period:'7d',metric:'kg',type:'all',who:'b',sel:null,dtotals:null};
const dayKey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const qOf=d=>{const x=new Date(d);return x.getFullYear()+'-Q'+(Math.floor(x.getMonth()/3)+1)};
const bById=id=>D.buildings.find(b=>b.id===id),bByName=n=>D.buildings.find(b=>b.name===n);

/* ---------- router ---------- */
/* student-life pages: one view, drawn by campus/ui.js */
const LIFE=['campus','classes','shuttles','food','whatson','health','services','places','safety','howto'];
const LAB=['lab','insights','living','review','pilot','station','ask','methods','data'];
const VIEWS=[...LIFE,...LAB,'home','live','buildings','tracker','reports','footprint','waste','guide','involved','office'];
const PAGES={lab:['Research','Research Lab','Plan a study, check a dataset and run the right analysis. Everything stays on this device.'],
 insights:['Campus performance','Campus performance','University-reported targets and trends, with the gaps marked.'],
 living:['Research','Living Lab proposal','A proposed waste-sorting study for Campus as a Living Lab 2027.'],
 review:['Research','For reviewers','A proposed Living Lab study, shown step by step with simulated data.'],
 pilot:['Research','Pilot workspace','Stations, audits, messages and results for the proposed waste study.'],
 station:['Take action','Bin station','Look up any item for the bins in front of you.'],
 ask:['Help','Ask Green Jays','Answers from checked campus information, with links to the source.'],
 methods:['Research','Methods','Every factor, formula and assumption behind a number in this app.'],
 data:['Data','Data sources','Where each dataset comes from, when it was refreshed and what it cannot tell you.'],
 home:['Dashboard','Overview','Campus progress, live conditions and community tracking for Johns Hopkins.'],
 campus:['Student life','Campus','Classes, shuttles, food, safety and every Hopkins service in one place.'],
 classes:['Student life','Classes','Your week, deadlines, key dates and study tools.'],
 shuttles:['Student life','Shuttles','Live arrivals, night rides, free city buses and parking.'],
 food:['Student life','Food','Where to eat. Hours change often, so cards open the official page.'],
 whatson:['Student life','Events & rec','What’s on at Hopkins this week, clubs and the rec center.'],
 health:['Student life','Health','Doctor visits, counseling and 24/7 crisis support.'],
 services:['Student life','Services','Offices that sort out IDs, IT, visas, careers and housing.'],
 places:['Student life','Find a building','Tap a building for walking directions.'],
 safety:['Student life','Safety','Save these numbers in your phone now.'],
 howto:['Student life','How-to guides','Step-by-step help, with app download links.'],
 live:['Dashboard','Live campus','Weather and air quality right now, every JHU building on the map, and the latest sustainability news.'],
 buildings:['Track','Buildings','Totals from entries people choose to share. They follow how many people use the app, not how well a building performs.'],
 tracker:['Track','My impact','Log trips, meals and habits. Kept on this device. No name, no login.'],
 reports:['Track','Quarterly reports','Published each quarter as a web page, a typeset PDF and open CSV data.'],
 footprint:['Campus data','Emissions','JHU Scope 1 and 2 greenhouse gas emissions, goals and year-over-year change.'],
 waste:['Campus data','Waste, food & transport','Diversion, dining, transportation and green labs, from JHU\'s 2026 Progress Report.'],
 guide:['Take action','Green guide','Which bin, how to get around without a car, and low-waste living on campus.'],
 involved:['Take action','Get involved','Join a green group in one tap, find events coming up, and get internships, grants and the newsletter.'],
 office:['For the Office','Office & widgets','What Green Jays offers the JHU Office of Climate & Sustainability: how it runs itself, widgets for every building and school, privacy, and how to launch.']};
let current='';
const TABORD=['home','campus','tracker','involved'];
function route(){
 const want=location.hash.slice(1)||'home';
 if(want==='settings'){history.replaceState(null,'',location.pathname+location.search+'#'+(current||'home'));openSettings();if(current)return}
 if(want==='more'){history.replaceState(null,'',location.pathname+location.search+'#'+(current||'home'));openSheet($('#explore'));if(current)return}
 const base=want.split('/')[0];const target=VIEWS.includes(base)?base:((document.getElementById(want)||{}).closest?.('.view')?.id.slice(2)||'home');
 const R=document.documentElement;
 if(!current||target===current||reduce||want==='log'){doRoute();return}
 const a=TABORD.indexOf(current),b=TABORD.indexOf(target);
 R.dataset.nav=(a>-1&&b>-1)?(b>a?'right':'left'):(b>-1?'pop':'push');
 if(document.startViewTransition&&!R.classList.contains('wide')){const t=document.startViewTransition(doRoute);t.ready.catch(()=>{});/* a quick second tap skips the animation, which is fine */t.finished.finally(()=>{delete R.dataset.nav}).catch(()=>{});return}
 doRoute();clearTimeout(route.t);route.t=setTimeout(()=>{delete R.dataset.nav},600);
}
/* small in-page tabs: buttons in [data-tabs=x] show the matching [data-in=x][data-p] block */
function showPane(set,p){$$(`[data-tabs="${set}"] button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.pane===p));$$(`[data-in="${set}"]`).forEach(d=>{const on=d.dataset.p===p;d.hidden=!on;if(on)d.querySelectorAll('.rv').forEach(x=>x.classList.add('in'))})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tabs] button');if(b)showPane(b.closest('[data-tabs]').dataset.tabs,b.dataset.pane)});
function doRoute(){
 let h=location.hash.slice(1)||'home',anchor=null,sub='';{const k=h.indexOf('/');if(k>0&&LAB.includes(h.slice(0,k))){sub=h.slice(k+1);h=h.slice(0,k)}}
 if(h==='settings'||h==='more')h=current||'home';
 if(h==='log'){history.replaceState(null,'',location.pathname+location.search+'#'+(current||'home'));openLog();if(current)return;h='home'}
 if(!VIEWS.includes(h)){const el=document.getElementById(h);const v=el&&el.closest('.view');if(v){anchor=el;h=v.id.slice(2);const pn=el.closest('[data-in]');if(pn)showPane(pn.dataset.in,pn.dataset.p)}else h='home'}
 const view=$('#v-'+(LIFE.includes(h)?'campus':h));
 $$('.view').forEach(v=>v.classList.toggle('on',v===view));
 $$('.nlinks a,.menu a,.appbar a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const pg=PAGES[h];$('#pbCrumb').textContent=pg[0];$('#pbTitle').textContent=pg[1];$('#pbSub').textContent=pg[2];document.title=pg[1]+' · Green Jays';
 document.body.classList.toggle('home',h==='home');document.body.dataset.page=h;setPageImg(h);if(typeof drawIcons==='function')drawIcons(view);
 reveal(view);reveal($('footer'));
 if(anchor)setTimeout(()=>anchor.scrollIntoView({behavior:'smooth',block:'start'}),80);else if(current!==h){window.scrollTo(0,0);const mn=$('.main');if(mn)mn.scrollTop=0}
 current=h;navState();if(window.GJShell)window.GJShell.show(h,sub);if(window.GJCampus)window.GJCampus.show(h);if(typeof appHead==='function')appHead(h);
 if(h==='footprint'||h==='waste')setTimeout(animateData,250);
 setTimeout(drawCharts,60);
 if(h==='live')setTimeout(initMap,60);
 if(h==='buildings'||h==='home'){drawBoard();drawOverview()}
}
addEventListener('hashchange',route);


/* ---------- footprint ---------- */
$('#goals').innerHTML=GOALS.map((g,i)=>{const r=42,Cc=2*Math.PI*r;return `<div class="g t s4 rv" style="--d:${i}"><div class="goal"><svg class="ring" viewBox="0 0 104 104" role="img" aria-label="${g.v} percent"><circle cx="52" cy="52" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/><circle cx="52" cy="52" r="${r}" fill="none" stroke="${g.c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${Cc}" stroke-dashoffset="${Cc}" data-off="${Cc*(1-g.v/100)}" transform="rotate(-90 52 52)" style="transition:stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)"/><text x="52" y="60" text-anchor="middle">${g.v}%</text></svg><div style="display:grid;gap:6px"><h3>${g.h}</h3><p class="mute" style="font-size:15px">${g.p}</p></div></div></div>`}).join('');
let emMode='market';
function drawEm(){const s1=EM.s1.reduce((a,b)=>a+b[1],0),s2=EM[emMode].s2,max=Math.max(s2,EM.s1[0][1]);const rows=[...EM.s1.map(r=>[r[0],r[1],'']),['Bought electricity, steam and chilled water',s2,'g']];
 $('#emBars').innerHTML=rows.map(r=>`<div class="bar"><div class="lab"><span>${r[0]}</span><b>${fmt(r[1])} t</b></div><div class="tr"><div class="fill ${r[2]}" data-w="${(r[1]/max*100).toFixed(1)}"></div></div></div>`).join('');
 $('#emNote').textContent=`Total (${EM[emMode].label}): ${fmt(s1+s2)} t CO₂e, of which Scope 1 is ${fmt(s1)} t. ${emMode==='market'?'Clean-power contracts shrink bought energy far below the grid average.':'On the grid-average method, bought energy is the largest source.'}`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>$$('#emBars .fill').forEach(f=>f.style.width=f.dataset.w+'%')))}
$$('#v-footprint .toggle button').forEach(b=>b.addEventListener('click',()=>{emMode=b.dataset.m;$$('#v-footprint .toggle button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawEm()}));
$('#foodBars').innerHTML=FOOD.map(f=>`<div class="bar"><div class="lab"><span>${f[0]}</span><b>${f[1]}%</b></div><div class="tr"><div class="fill ${f[2]}" data-w="${f[1]}"></div></div></div>`).join('');
function animateData(){drawEm();$$('#foodBars .fill').forEach(f=>f.style.width=f.dataset.w+'%');$$('.ring circle[data-off]').forEach(c=>c.style.strokeDashoffset=c.dataset.off)}

/* ---------- sorter ---------- */
const ICON={compost:'<svg viewBox="0 0 56 56" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 44c0-18 12-30 32-30-2 20-14 32-32 30zM12 44l16-16"/></svg>',recycle:'<svg viewBox="0 0 56 56" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 14l6-6 6 6M28 8v14M12 34l-2 8 8 2M10 42l12-7M46 34l2 8-8 2M48 42l-12-7"/></svg>',trash:'<svg viewBox="0 0 56 56" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 16h36M22 16v-6h12v6M14 16l3 32h22l3-32"/></svg>',special:'<svg viewBox="0 0 56 56" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="28" cy="28" r="18"/><path d="M28 18v12M28 37v1"/></svg>'};
const LABEL={compost:'Compost · green bin',recycle:'Recycling · blue bin',trash:'Trash · gray bin',special:'Special handling'};
$('#items').innerHTML=ITEMS.map(i=>`<option value="${esc(i[0])}">`).join('');
const POP=['coffee cup (paper)','pizza box','plastic water bottle (#1)','chip bag','glass bottle','styrofoam cup','banana peel','laptop'];
$('#chips').innerHTML=POP.map(p=>`<button type="button">${esc(p)}</button>`).join('');
$$('#chips button').forEach(b=>b.addEventListener('click',()=>{$('#q').value=b.textContent;sortItem()}));
function streamNote(){const c=$('#campus').value;$('#stream').textContent=(DUAL.includes(c)?`${CNAME[c]} uses dual-stream recycling: paper and cardboard go in a separate bin from cans, bottles and containers.`:`${CNAME[c]} uses single-stream recycling: all recyclables share one bin.`)+(c==='pea'?' Compost at Peabody is only in the dining hall.':'')}
function sortItem(){sortItem.seen=$('#q').value+$('#campus').value;const q=$('#q').value.trim().toLowerCase(),c=$('#campus').value;streamNote();document.documentElement.classList.toggle('asked',!!q);if(!q)return;
 const it=ITEMS.find(i=>i[0]===q)||ITEMS.find(i=>i[0].includes(q))||ITEMS.find(i=>q.split(/\s+/).some(w=>w.length>2&&i[0].includes(w)));const box=$('#answer');
 if(!it){box.className='g t s5 answer rv in';box.innerHTML=`<div class="top2">${ICON.special}<h3>Not on our list yet</h3></div><p>Check the bin sign. JHU's rule when unsure: gray trash, so it doesn't spoil a bin of recycling or compost.</p>`;return}
 let bin=it[1],msg=it[2];
 /* sourced rules first; ask for the kind of building only when it changes the answer */
 {const U=window.GJRules,place=c==='hw'?(sortItem.place||'hw'):c,r=U.classify(it[0],place,sortItem.pick);
  if(r.status==='ask'){box.className='g t s5 answer rv in';box.innerHTML=`<div class="top2">${ICON.special}<div><p class="src">${esc(it[0])} · ${esc(CNAME[c])}</p><h3>${esc(r.q)}</h3></div></div><div class="chips">${r.o.map((o,i)=>`<button type="button" data-o="${i}">${esc(o[0].replace('Homewood ','').replace(/^./,x=>x.toUpperCase()))}</button>`).join('')}</div>`;box.querySelectorAll('[data-o]').forEach(b=>b.addEventListener('click',()=>{const o=r.o[+b.dataset.o];if(o[2])sortItem.place=o[2];else sortItem.pick=o[1];sortItem();sortItem.pick=null}));return}
  if(it[0]==='glass bottle'||r.stream==='mixed'&&place==='hw-res'){box.className='g t s5 answer rv in '+r.bin;box.innerHTML=`<div class="top2">${ICON[r.bin]}<div><p class="src" style="color:rgba(255,255,255,.8)">${esc(it[0])} · ${esc(r.place)}</p><h3>${LABEL[r.bin]}</h3></div></div><p>${esc((r.say||it[2])+(r.stream==='mixed'?' Residence halls use one mixed recycling bin.':''))}</p>`+(place.startsWith('hw-')?'<button type="button" class="btn glass" id="notHere">Different building</button>':'');const n=$('#notHere');if(n)n.addEventListener('click',()=>{sortItem.place=null;sortItem()});return}
 }
 if(it[3]==='tc'){if(c==='hw'){bin='special';msg='At Homewood, chip bags and wrappers can go to TerraCycle (request by work order). Otherwise, gray trash.'}else msg='Gray trash. TerraCycle collection is Homewood-only.'}
 if(bin==='compost'&&c==='pea')msg+=' At Peabody, compost bins are only in the dining hall; elsewhere use trash.';
 let extra='';if(bin==='recycle'&&it[3])extra=DUAL.includes(c)?(it[3]==='paper'?' On this campus: the paper and cardboard bin.':' On this campus: the cans, bottles and containers bin, not the paper bin.'):' On this campus all recyclables share one bin.';
 box.className='g t s5 answer rv in '+bin;box.innerHTML=`<div class="top2">${ICON[bin]}<div><p class="src" style="color:rgba(255,255,255,.8)">${esc(it[0])} · ${esc(CNAME[c])}</p><h3>${LABEL[bin]}</h3></div></div><p>${esc(msg+extra)}</p>`}
$('#q').addEventListener('input',()=>{if(ITEMS.some(i=>i[0]===$('#q').value.trim().toLowerCase()))sortItem()});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sortItem()}});
/* leaving the box must not redraw an answer whose buttons are about to be tapped */
$('#q').addEventListener('change',()=>{if(sortItem.seen!==$('#q').value+$('#campus').value)sortItem()});
$('#campus').addEventListener('change',()=>{streamNote();sortItem()});
streamNote();

/* ---------- tracker ---------- */
const S=GJ.state;
let meal='chicken',habit='cup',kind='trip';
$('#mealOpts').innerHTML=MEALS.map(m=>`<button type="button" data-v="${m[0]}" aria-pressed="${m[0]===meal}">${m[1]}</button>`).join('');
$('#habitOpts').innerHTML=HABITS.map(h=>`<button type="button" data-v="${h[0]}" aria-pressed="${h[0]===habit}">${h[1]}</button>`).join('');
$$('#mealOpts button').forEach(b=>b.addEventListener('click',()=>{meal=b.dataset.v;$$('#mealOpts button').forEach(x=>x.setAttribute('aria-pressed',x===b));preview()}));
$$('#habitOpts button').forEach(b=>b.addEventListener('click',()=>{habit=b.dataset.v;$$('#habitOpts button').forEach(x=>x.setAttribute('aria-pressed',x===b));preview()}));
$$('.seg button').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.k;$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));['trip','meal','habit'].forEach(k=>$('#f-'+k).hidden=k!==kind);preview()}));
const MODE=Object.fromEntries(Object.entries(FAC.MODES).map(([k,v])=>[k,v.label]));
const sgn=kg=>kg>0?IMP.show(kg)+' kg saved':kg<0?IMP.show(-kg)+' kg added':'no change';
/* what an entry says about itself, in words */
function verdict(e){const r=IMP.safe(e);if(e.status==='unconfirmed')return'not confirmed';if(e.k==='habit')return'counted, no carbon claim';if(r.kind==='activity')return'counted, no saving claimed';if(r.kind==='existing')return'your usual way, no change';return sgn(r.avoided)}
const baseName=(k,b)=>!b?'':b==='same'?'your usual way':k==='trip'?({car:'driving alone',suv:'driving an SUV or truck alone',carpool:'carpooling',shuttle:'the JHU shuttle',transit:'an MTA bus',rail:'Light Rail or Metro',walk:'walking or biking',circ:'a free city bus',bike:'biking'}[b]||b):(FAC.food[b]||{label:b}).label.toLowerCase();
const MOPT='<option value="">Pick one (or leave blank to claim no saving)</option><option value="same">The same. This is my usual</option>'+Object.entries(FAC.food).map(([k,f])=>`<option value="${k}">${f.label}</option>`).join('');
$('#mbase').innerHTML=MOPT;$('#uMeal').innerHTML=MOPT;
$('#mtable tbody').innerHTML=Object.values(FAC.food).map(f=>`<tr><th scope="row">${f.label}</th><td>${f.value}${f.low||f.high?` <small>(most farms ${f.low?'above '+f.low:''}${f.low&&f.high?', ':''}${f.high?'below '+f.high:''})</small>`:''}</td><td>${IMP.mealKg(Object.keys(FAC.food).find(k=>FAC.food[k]===f)).toFixed(2)}</td></tr>`).join('');
function draft(){if(kind==='trip'){const m=$('#tmode').value,e={k:'trip',mode:m,mi:parseFloat($('#tmiles').value),base:$('#tbase').value||undefined};if(m==='carpool')e.n=+$('#tpeople').value;return e}if(kind==='meal')return{k:'meal',p:meal,base:$('#mbase').value||undefined};return{k:'habit',h:habit}}
function preview(){$('#tpeopleF').hidden=$('#tmode').value!=='carpool';const e=draft(),r=IMP.safe(e);let t;if(r.kind==='invalid')t=r.error+'.';else if(e.k==='habit')t='Counted as an activity. We make no carbon claim for habits.';else{t=`This ${e.k==='trip'?'trip':'meal'} is about ${IMP.show(r.actual)} kg CO₂e. `;t+=r.kind==='changed'?`Compared with ${baseName(e.k,e.base)}: ${sgn(r.avoided)}.`:r.kind==='existing'?'It is your usual way, so nothing changes.':'Pick what you would otherwise have done to see a saving.'}$('#preview').textContent=t}
['#tmode','#tbase','#mbase'].forEach(q=>$(q).addEventListener('change',preview));['#tmiles','#tpeople'].forEach(q=>$(q).addEventListener('input',preview));
function needBuilding(){if(S.building)return false;openSetup(1);return true}
function log(e,force){if(needBuilding())return null;e={...e,t:e.t||Date.now(),status:'confirmed'};if(!e.base&&e.k!=='habit'&&S.usual[e.k])e.base=S.usual[e.k];if(!e.base)delete e.base;
 const bad=IMP.safe(e);if(bad.kind==='invalid'){toast(bad.error);return null}
 if(!force&&IMP.duplicate(S.entries,e)){toast('You logged this a moment ago.',['Log it again',()=>log(e,true)]);return null}
 const before=earned(),x=GJ.add(e);toast('Logged: '+verdict(x),['Undo',()=>GJ.remove(x.lid)]);const nb=P.game===false?[]:earned().filter(b=>!before.includes(b));if(nb.length)setTimeout(()=>{toast('New badge: '+BADGES.find(b=>b.id===nb[0]).h);confetti()},1800);return x}
const noonOf=v=>{if(!v)return Date.now();const[y,m,d]=v.split('-').map(Number),t=new Date(y,m-1,d,12).getTime();return GJ.dayKey(new Date())===v?Date.now():t};
$('#f-trip').addEventListener('submit',e=>{e.preventDefault();const d=draft(),t=noonOf($('#twhen').value);if(t>Date.now()+6e4){toast('Pick today or an earlier day');return}d.t=t;log(d)});
$('#f-meal').addEventListener('submit',e=>{e.preventDefault();log(draft())});
$('#f-habit').addEventListener('submit',e=>{e.preventDefault();log(draft())});

const BADGES=[
 {id:'first',h:'First step',p:'Log anything',f:E=>E.length>=1,ic:'<path d="M12 21V8M6 14l6-6 6 6"/>'},
 {id:'streak3',h:'Three in a row',p:'3-day streak',f:()=>streak()>=3,ic:'<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>'},
 {id:'car10',h:'Car-free 10',p:'10 car-free trips',f:E=>E.filter(e=>e.k==='trip'&&!['car','suv','carpool'].includes(e.mode)).length>=10,ic:'<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-9h5l3 9M10 8h-2"/>'},
 {id:'plant5',h:'Plant power',p:'5 plant-based meals',f:E=>E.filter(e=>e.k==='meal'&&['tofu','beans','peas','nuts'].includes(e.p)).length>=5,ic:'<path d="M5 19c0-8 6-14 15-14-1 9-7 15-15 14zM5 19l7-7"/>'},
 {id:'habit20',h:'Habit builder',p:'20 green habits',f:E=>E.filter(e=>e.k==='habit').length>=20,ic:'<path d="M4 12l5 5L20 6"/>'},
 {id:'kg25',h:'25 active days',p:'Logged something on 25 days',f:E=>new Set(E.map(e=>dayKey(e.t))).size>=25,ic:'<circle cx="12" cy="12" r="8"/><path d="M9 12h6M12 9v6"/>'},
 {id:'kg100',h:'Century',p:'100 activities confirmed',f:E=>E.length>=100,ic:'<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>'},
 {id:'all3',h:'All-rounder',p:'A trip, meal and habit in one day',f:E=>{const by={};E.forEach(e=>{const k=dayKey(e.t);(by[k]=by[k]||new Set).add(e.k)});return Object.values(by).some(s=>s.size===3)},ic:'<circle cx="7" cy="12" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="17" cy="17" r="3"/>'}
];
const conf=()=>S.entries.filter(IMP.confirmed);
function streak(){const days=new Set(conf().map(e=>dayKey(e.t)));let st=0;const d=new Date();if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);while(days.has(dayKey(d))){st++;d.setDate(d.getDate()-1)}return st}
const earned=()=>BADGES.filter(b=>b.f(conf())).map(b=>b.id);
const CHAL=[{h:'Car-free week',p:'7 trips by foot, bike, shuttle or transit.',goal:7,f:e=>e.k==='trip'&&!['car','suv','carpool'].includes(e.mode)},{h:'Five plant-based meals',p:'Tofu, beans, peas, lentils or nuts.',goal:5,f:e=>e.k==='meal'&&['tofu','beans','peas','nuts'].includes(e.p)},{h:'Zero-waste habits',p:'10 habits: cups, compost, sorting and more.',goal:10,f:e=>e.k==='habit'}];
/* periods */
let RG='week';const day0=(d,n=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function period(){const now=new Date(),t0=day0(now),end=day0(now,1);if(RG==='today')return{a:t0,b:end,n:'today'};if(RG==='week')return{a:day0(now,-6),b:end,n:'this week'};if(RG==='month')return{a:day0(now,-29),b:end,n:'in the last 30 days'};
 if(RG==='term'){const y=now.getFullYear(),a=now.getMonth()>=7?new Date(y,7,15):new Date(y,0,1);return{a:a>t0?t0:a,b:end,n:'since '+a.toLocaleDateString('en-US',{month:'short',day:'numeric'})}}
 const p=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};let a=p($('#rFrom').value)||day0(now,-6),b=p($('#rTo').value)||t0;if(b<a)[a,b]=[b,a];return{a,b:day0(b,1),n:'in these dates'}}
function buckets(a,b){const n=Math.round((b-a)/864e5),step=n>45?7:1,o=[];for(let d=a;d<b;d=day0(d,step)){const e=day0(d,step);o.push([d,e>b?b:e])}return{o,step,n}}
$$('#rng button').forEach(b=>b.addEventListener('click',()=>{RG=b.dataset.r;$$('#rng button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#rngDates').hidden=RG!=='custom';if(RG==='custom'&&!$('#rFrom').value){const n=new Date();$('#rFrom').value=dayKey(day0(n,-13));$('#rTo').value=dayKey(n)}renderTracker()}));
['#rFrom','#rTo'].forEach(q=>$(q).addEventListener('change',()=>renderTracker()));
const eName=e=>e.k==='trip'?`${MODE[e.mode]||'Trip'}, ${e.mi} mi`:e.k==='meal'?`${(FAC.food[e.p]||{label:'Meal'}).label} meal`:(HABITS.find(h=>h[0]===e.h)||['','Habit'])[1];
function renderTracker(){
 const pr=period(),sm=IMP.summary(S.entries,pr.a.getTime(),pr.b.getTime()),d0=day0(new Date(),-6),wk=conf().filter(e=>e.t>=d0.getTime());
 $('#kTitle').textContent='Estimated savings '+pr.n;$('#kAvoid').textContent=(sm.avoided<0?'−':'')+IMP.show(Math.abs(sm.avoided));$('#kActs').textContent=sm.n;$('#kStreak').textContent=streak();
 const B=buckets(pr.a,pr.b),per=B.o.map(([a,b])=>[a,b,IMP.summary(S.entries,a.getTime(),b.getTime())]),mx=Math.max(.05,...per.map(p=>Math.abs(p[2].avoided))),today=dayKey(new Date());
 $('#week').style.gridTemplateColumns=`repeat(${per.length},minmax(0,1fr))`;$('#week').classList.toggle('dense',per.length>10);
 const lab=(d,i)=>per.length<=7?d.toLocaleDateString('en-US',{weekday:'short'}):i%Math.ceil(per.length/5)?'':d.toLocaleDateString('en-US',{month:'numeric',day:'numeric'});
 $('#week').innerHTML=per.map(([a,b,s],i)=>{const v=s.avoided;return `<div class="day${dayKey(a)===today?' today':''}${v<0?' neg':''}" title="${esc(a.toLocaleDateString('en-US',{month:'short',day:'numeric'}))}: ${esc(sgn(v))}, ${s.n} ${s.n===1?"activity":"activities"}"><em>${v&&per.length<=10?(v<0?'−':'')+IMP.show(Math.abs(v)):''}</em> <i class="${v?'':'zero'}" style="height:${v?Math.max(6,Math.abs(v)/mx*96):3}px"></i> <small>${lab(a,i)}</small></div>`}).join('');
 $('#week').setAttribute('aria-label',`Estimated savings ${pr.n}, by ${B.step===7?'week':'day'}: `+per.map(([a,,s])=>`${a.toLocaleDateString('en-US',{month:'short',day:'numeric'})} ${s.avoided.toFixed(1)} kg`).join('; '));
 $('#split').innerHTML=[['Changed from your usual',sm.kinds.changed],['Your usual way already',sm.kinds.existing],['No comparison given',sm.kinds.activity]].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
 $('#equiv').textContent=sm.avoided>.05?`About ${fmt(sm.avoided/CAR)} miles in an average car.`:sm.avoided<-.05?'You used more than your comparison.':sm.n?'Activities counted. No net saving in this period.':'Your first activity starts the chart.';
 $('#meth').innerHTML=`<p>These are estimates from what you reported, not measurements. They compare what you did with what you said you would otherwise do${sm.added?`. ${IMP.show(sm.saved)} kg saved and ${IMP.show(sm.added)} kg added`:''}.</p><p>What you did ${pr.n} emitted about ${IMP.show(sm.actual)} kg CO₂e.${sm.unconfirmed?` ${sm.unconfirmed} entr${sm.unconfirmed>1?'ies are':'y is'} not confirmed and not counted.`:''}</p><p>We cannot tell whether Green Jays caused any change. That needs a study with a comparison group.</p><p>Method version ${FAC.METHOD}.</p>`;
 $('#weekCard').classList.toggle('empty',!sm.n);
 $('#log').innerHTML=S.entries.length?S.entries.slice(0,60).map(e=>{const when=new Date(e.t).toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric'});return `<div class="ent"><div>${esc(eName(e))}<small>${esc(when)} · ${esc(verdict(e))}${e.base&&e.base!=='same'?' vs '+esc(baseName(e.k,e.base)):''}</small></div>${e.status==='unconfirmed'?`<button type="button" class="yes" data-y="${esc(e.lid)}">Confirm</button>`:e.k==='habit'?'':`<button type="button" class="ed" data-e="${esc(e.lid)}" aria-label="Edit ${esc(eName(e))}, ${esc(when)}">Edit</button>`}<button type="button" data-l="${esc(e.lid)}" aria-label="Delete ${esc(eName(e))}, ${esc(when)}">✕</button></div>`}).join(''):'<p class="mute">Nothing yet. Tap something you did today.</p>';
 $$('#log [data-l]').forEach(b=>b.addEventListener('click',async()=>{const e=await GJ.remove(b.dataset.l);if(e)toast('Deleted',['Undo',()=>GJ.restore(e)])}));
 $$('#log [data-y]').forEach(b=>b.addEventListener('click',()=>GJ.update(b.dataset.y,{status:'confirmed'})));
 $$('#log [data-e]').forEach(b=>b.addEventListener('click',()=>editEntry(b.dataset.e)));
 $('#chal').innerHTML=CHAL.map(c=>{const n=wk.filter(c.f).length,pct=Math.min(100,n/c.goal*100),dn=n>=c.goal;return `<div class="chrow${dn?' done':''}"><div><b>${c.h}</b><small>${c.p}</small></div><em>${dn?'Done':Math.min(n,c.goal)+' of '+c.goal}</em><i><u style="width:${pct}%"></u></i></div>`}).join('');
 const got=earned();
 $('#bdgN').textContent=got.length?`${got.length} of ${BADGES.length} earned`:'Log something to earn the first';
 $('#badges').innerHTML=BADGES.map(b=>`<div class="badge${got.includes(b.id)?' got':''}"><svg viewBox="0 0 24 24" fill="none" stroke="${got.includes(b.id)?'#f5cf3a':'currentColor'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${b.ic}</svg><b>${b.h}</b><span>${b.p}</span></div>`).join('');
 const chip=$('#syncChip'),pend=GJ.pending();
 chip.className='chip'+(GJ.live?' on':'');
 chip.innerHTML=GJ.live&&!S.share?'<i></i>Kept on this device. Turn on sharing in Settings to add your totals to the campus.':GJ.live?`<i></i>${pend?`${pend} waiting to sync to the campus totals`:'Synced to campus totals'} · device code ${esc(S.device.slice(0,8))}`:'<i></i>Saved on this device. Campus totals switch on once the app\'s database is connected.';
}
/* edit an entry */
function editEntry(lid){const e=S.entries.find(x=>x.lid===lid);if(!e)return;const f=$('#editForm');f.dataset.lid=lid;$('#edName').textContent=eName(e);$('#edMilesF').hidden=e.k!=='trip';if(e.k==='trip')$('#edMiles').value=e.mi;$('#edBase').innerHTML=(e.k==='trip'?$('#tbase'):$('#mbase')).innerHTML;$('#edBase').value=e.base||'';$('#edDate').value=dayKey(e.t);$('#edDate').max=dayKey(new Date());$('#edErr').textContent='';openSheet($('#editSheet'))}
$('#editForm').addEventListener('submit',ev=>{ev.preventDefault();const lid=ev.target.dataset.lid,e=S.entries.find(x=>x.lid===lid);if(!e)return;const p={base:$('#edBase').value||undefined};if(e.k==='trip')p.mi=parseFloat($('#edMiles').value);if($('#edDate').value&&$('#edDate').value!==dayKey(e.t))p.t=noonOf($('#edDate').value);if(p.t>Date.now()+6e4){$('#edErr').textContent='Pick today or an earlier day.';return}const c=IMP.safe({...e,...p});if(c.kind==='invalid'){$('#edErr').textContent=c.error+'.';return}GJ.update(lid,p);closeSheets();toast('Saved')});
/* routines come back as questions */
function renderAsk(){const Q=P.ask===false?[]:GJ.questions(),nice=q=>q.ago===0?'Today':q.ago===1?'Yesterday':q.date.toLocaleDateString('en-US',{weekday:'long'});
 const row=q=>`<div class="askrow"><div><b>${esc(q.r.label)}</b><small>${nice(q)}</small></div><button type="button" class="sbtn sm" data-q="${esc(q.id)}" data-a="1" aria-label="Yes, ${esc(q.r.label)}, ${nice(q)}">Yes</button><button type="button" class="sbtn sm ghost" data-q="${esc(q.id)}" data-a="0" aria-label="No, ${esc(q.r.label)}, ${nice(q)}">No</button></div>`;
 [['#askCard','#askList',8],['#adAsk','#adAskList',2]].forEach(([c,l,n])=>{const C=$(c);if(!C)return;C.hidden=!Q.length;$(l).innerHTML=Q.slice(0,n).map(row).join('');$$(l+' button').forEach(b=>b.addEventListener('click',()=>{const q=GJ.questions().find(x=>x.id===b.dataset.q);if(!q)return;const e=GJ.answer(q,b.dataset.a==='1');toast(e?'Counted: '+verdict(e):'Not counted')}))})}
$('#askAll').addEventListener('click',()=>{const Q=GJ.questions();Q.forEach(q=>GJ.answer(q,true));toast(`${Q.length} confirmed`)});
/* comparison, goal, earlier entries */
function renderUsual(){$('#uTrip').value=S.usual.trip||'';$('#uMeal').value=S.usual.meal||'';const n=S.entries.filter(e=>e.from1&&!e.base&&e.k!=='habit').length,box=$('#oldNote');box.hidden=!n;if(n){const ready=S.usual.trip||S.usual.meal;box.innerHTML=`<p><b>${n} earlier entr${n>1?'ies':'y'}</b> used the old method, which assumed every trip replaced a car and every meal replaced beef. We stopped claiming that. ${ready?'You can apply your comparison to them.':'Pick your comparison above to include them again.'}</p>${ready?'<button type="button" class="sbtn sm" id="oldGo">Apply my comparison</button>':''}`;const b=$('#oldGo');if(b)b.addEventListener('click',()=>{let k=0;['trip','meal'].forEach(t=>{if(S.usual[t])k+=GJ.applyBaseline(t,S.usual[t])});toast(`${k} entries updated`)})}}
$('#uTrip').addEventListener('change',e=>{GJ.setUsual('trip',e.target.value);toast('Used for new trips')});$('#uMeal').addEventListener('change',e=>{GJ.setUsual('meal',e.target.value);toast('Used for new meals')});
const GOALF={active:['walk or bike trips',e=>e.k==='trip'&&(e.mode==='walk'||e.mode==='bike')],shared:['bus, shuttle or rail trips',e=>e.k==='trip'&&['shuttle','transit','circ','rail'].includes(e.mode)],plant:['plant-based meals',e=>e.k==='meal'&&['tofu','beans','peas','nuts'].includes(e.p)],habit:['low-waste habits',e=>e.k==='habit']};
function renderGoal(){const g=S.goal||{},f=GOALF[g.kind];$('#gKind').value=f?g.kind:'';if(document.activeElement!==$('#gN'))$('#gN').value=g.n||3;$('#gN').disabled=!f;if(!f){$('#gBar').innerHTML='<p class="src">Optional. Only you can see it.</p>';return}const d=day0(new Date(),-6).getTime(),n=conf().filter(e=>e.t>=d&&f[1](e)).length,pc=Math.min(100,n/g.n*100);$('#gBar').innerHTML=`<div class="chrow${n>=g.n?' done':''}"><div><b>${n} of ${g.n} ${f[0]}</b><small>In the last 7 days</small></div><em>${n>=g.n?'Reached':''}</em><i><u style="width:${pc}%"></u></i></div>`}
function setGoal(){const k=$('#gKind').value,n=Math.min(50,Math.max(1,Math.round(+$('#gN').value||3)));S.goal=k?{kind:k,n}:null;GJ.save();renderGoal()}
$('#gKind').addEventListener('change',setGoal);$('#gN').addEventListener('change',setGoal);
$('#logCsv').addEventListener('click',()=>exportLog());
$('#twhen').value=dayKey(new Date());$('#twhen').max=dayKey(new Date());
[renderAsk,renderUsual,renderGoal].forEach(f=>GJ.on('change',f));
GJ.on('full',()=>toast('This browser is out of storage. Download your entries so nothing is lost.'));
$('#myBuilding').addEventListener('change',e=>{GJ.setBuilding(e.target.value);toast(e.target.value?'Your logs now count for '+e.target.value:'Building cleared')});
GJ.on('change',()=>{renderTracker();drawBoard()});
GJ.on('sync',()=>{renderTracker();refreshTotals()});

/* ---------- buildings ---------- */
function fillBuildingSelect(){
 const groups={residence:'Residences',academic:'Academic',['student life']:'Student life',other:'Other buildings',campus:'Other campuses'};
 const by={};D.buildings.forEach(b=>{(by[b.type]=by[b.type]||[]).push(b)});
 $('#myBuilding').innerHTML='<option value="">Choose where you live or study…</option>'+Object.keys(groups).filter(k=>by[k]).map(k=>`<optgroup label="${groups[k]}">${by[k].sort((a,b)=>a.name.localeCompare(b.name)).map(b=>`<option${b.name===S.building?' selected':''}>${esc(b.name)}</option>`).join('')}</optgroup>`).join('');
 const su=$('#suBuilding');if(su){const v=su.value||S.building;su.innerHTML=$('#myBuilding').innerHTML;su.value=v}
}
function localTotals(key='building'){const now=Date.now(),qs=qOf(now),m={};S.entries.forEach(e=>{if(!e[key])return;const r=m[e[key]]=m[e[key]]||{building:e[key],actions_7d:0,kg_7d:0,people_7d:1,actions_q:0,kg_q:0,people_q:1,actions_all:0,kg_all:0};const k=e.kg||0;r.actions_all++;r.kg_all+=k;if(now-e.t<7*864e5){r.actions_7d++;r.kg_7d+=k}if(qOf(e.t)===qs){r.actions_q++;r.kg_q+=k}});return Object.values(m)}
async function refreshTotals(){if(!GJ.live)return;try{D.totals=await GJ.buildingTotals();D.campus=await GJ.campusTotals();D.daily=await GJ.daily();D.dtotals=(await GJ.deptTotals()||[]).map(r=>({...r,building:r.dept}))}catch(e){D.totals=null}drawBoard();drawReportsNow();styleMap();drawOverview()}
function rowsFor(period,who='b'){const src=who==='d'?(GJ.live&&D.dtotals?D.dtotals:localTotals('dept')):(GJ.live&&D.totals?D.totals:localTotals());const p=period;return src.map(r=>{const people=+r['people_'+p]||0,kg=+r['kg_'+p]||0,n=+r['actions_'+p]||0;return{name:r.building,people,kg,n,pp:people?kg/people:0}}).filter(r=>r.n>0)}
function drawBoard(){
 const W=D.who;$('#lbType').style.display=W==='d'?'none':'';
 const rows=rowsFor(D.period,W).map(r=>({...r,b:W==='b'?bByName(r.name):null})).filter(r=>W==='d'||D.type==='all'||(r.b&&r.b.type===D.type));
 const shown=GJ.live?rows.filter(r=>r.people>=MIN):rows,hidden=GJ.live?rows.length-shown.length:0;
 const key=D.metric==='kg'?'kg':D.metric==='pp'?'pp':'n';shown.sort((a,b)=>b[key]-a[key]);
 const mx=Math.max(1e-9,...shown.map(r=>r[key]));
 const val=r=>D.metric==='n'?fmt(r.n):fmt(r[key],1)+' kg';
 const sub=r=>D.metric==='n'?`${fmt(r.kg,1)} kg saved`:`${fmt(r.n)} actions`+(GJ.live?` · ${r.people} people`:'');
 const lb=$('#lb');
 if(!shown.length){lb.innerHTML=`<div class="empty"><b>${GJ.live?'No building has reached the privacy threshold yet':'No building totals yet'}</b><span>${GJ.live?`A building appears once ${MIN} people have logged there in this period.`:'Campus-wide leaderboards switch on once the database is connected. Until then, only your own logs show here.'}</span><a class="btn glass" href="#tracker" style="justify-self:start">Log your first action</a></div>`}
 else lb.innerHTML=shown.slice(0,25).map((r,i)=>`<button type="button" class="lbr${r.name===(D.who==='d'?S.dept:S.building)?' mine':''}${D.sel===r.name?' sel':''}" data-n="${esc(r.name)}"><span class="n">${i+1}</span><span class="nm">${esc(r.name)}<small>${esc(r.b?r.b.type+' · '+r.b.campus:'')}</small></span><span class="v">${val(r)}<small>${sub(r)}</small></span><span class="tr"><i data-w="${(r[key]/mx*100).toFixed(1)}"></i></span></button>`).join('');
 requestAnimationFrame(()=>requestAnimationFrame(()=>$$('#lb .tr i').forEach(i=>i.style.width=i.dataset.w+'%')));
 if(D.who==='b')$$('#lb .lbr').forEach(b=>b.addEventListener('click',()=>selectBuilding(b.dataset.n)));
 $('#lbNote').textContent=(GJ.live?'Totals from people who chose to share.':'Showing entries from this device only.')+(hidden?` ${hidden} more building${hidden>1?'s have':' has'} fewer than ${MIN} contributors and ${hidden>1?'are':'is'} hidden for privacy.`:'')+' More app users means a bigger total, so this is not a ranking of building performance. kg = estimated kg CO₂e saved.';
 // home battle
 const top=rowsFor('7d').filter(r=>!GJ.live||r.people>=MIN).sort((a,b)=>b.kg-a.kg).slice(0,5),tm=Math.max(1e-9,...top.map(r=>r.kg));
 $('#hbBattle').innerHTML=top.length?top.map((r,i)=>`<div class="brow"><span class="n">${i+1}</span><span>${esc(r.name)}</span><b>${fmt(r.kg,1)} kg</b><span class="tr"><i style="width:${(r.kg/tm*100).toFixed(0)}%"></i></span></div>`).join(''):`<p class="mute">${S.building?`Your logs count for ${esc(S.building)}.`:'Pick your building in My impact.'} ${GJ.live?'The first building to reach 3 people takes the top spot.':'Campus totals switch on once the database is connected.'}</p>`;
}
function wireToggle(id,keyName){$$('#'+id+' button').forEach(b=>b.addEventListener('click',()=>{D[keyName]=b.dataset.v;$$('#'+id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawBoard()}))}
wireToggle('lbPeriod','period');wireToggle('lbWho','who');wireToggle('lbMetric','metric');wireToggle('lbType','type');

function nearestCovered(b){if(!b||!b.lat||!D.covered.length)return null;let best=null,bd=1e9;D.covered.forEach(c=>{const dy=(c.lat-b.lat)*111000,dx=(c.lon-b.lon)*86000,d=Math.hypot(dx,dy);if(d<bd){bd=d;best=c}});return bd<70?best:null}
function pick(props,re){const k=Object.keys(props||{}).find(k=>re.test(k));return k?props[k]:null}
async function selectBuilding(name){
 D.sel=name;const b=bByName(name);$$('#lb .lbr').forEach(r=>r.classList.toggle('sel',r.dataset.n===name));
 $('#pName').textContent=name;$('#pBtns').style.display='flex';
 $('#pSub').textContent=b?[b.type,b.campus].filter(Boolean).join(' · '):'';
 const r=rowsFor(D.period).find(x=>x.name===name);
 const cov=nearestCovered(b);
 const facts=[];
 if(r&&(!GJ.live||r.people>=MIN))facts.push(['Estimated savings ('+({'7d':'this week',q:'this quarter',all:'all time'})[D.period]+')',fmt(r.kg,1)+' kg CO₂e'],['Actions logged',fmt(r.n)]);
 else facts.push(['Student activity',GJ.live?`Hidden until ${MIN} people log here`:'No logs from this device']);
 if(b&&b.address)facts.push(['Address',b.address]);
 if(b&&b.levels)facts.push(['Floors',b.levels]);
 if(b&&b.start)facts.push(['Built',b.start]);
 if(cov){const P=cov.properties||{};facts.push(['Maryland BEPS','Covered building'+(P.ubid_combi?' · '+P.ubid_combi:'')]);if(P.mde_sf)facts.push(['State-estimated size',fmt(+P.mde_sf)+' sq ft']);if(P.espm_prope)facts.push(['State property type',P.espm_prope])}
 $('#pFacts').innerHTML=facts.map(f=>`<div><span>${esc(f[0])}</span><b>${esc(f[1])}</b></div>`).join('');
 $('#pMine').textContent=S.building===name?'This is your building':'Make this my building';
 $('#pMap').style.display=b&&b.lat?'':'none';
 const m=$('#pMeter');m.innerHTML='';
 if(b){try{const md=await jget('data/meters/'+b.id+'.json',6000);drawMeter(md)}catch(e){m.innerHTML=`<div class="slot"><b>Energy meter data: not yet published</b><span>Monthly electricity, gas, steam and chilled water will chart here when JHU shares metered data for ${esc(name)}.</span></div>`}}
}
function drawMeter(md){const rows=md.monthly||[];const w=$('#pMeter').clientWidth||400,h=180,mx=Math.max(1,...rows.map(r=>r.electricity_kwh||0)),bw=(w-20)/Math.max(1,rows.length);
 $('#pMeter').innerHTML=`<div class="meter"><span class="lbl">Electricity, kWh per month · ${esc(md.source||'')}</span><svg viewBox="0 0 ${w} ${h}">${rows.map((r,i)=>{const bh=(r.electricity_kwh||0)/mx*(h-30);return `<rect x="${10+i*bw+2}" y="${h-20-bh}" width="${Math.max(2,bw-4)}" height="${bh}" rx="3" fill="#8cc4f2"/><text x="${10+i*bw+bw/2}" y="${h-5}" fill="rgba(255,255,255,.5)" font-size="10" text-anchor="middle">${esc((r.month||'').slice(5))}</text>`}).join('')}</svg></div>`}
$('#pMine').addEventListener('click',()=>{if(!D.sel)return;GJ.setBuilding(D.sel);$('#myBuilding').value=D.sel;$('#pMine').textContent='This is your building';toast('Your logs now count for '+D.sel)});
$('#pMap').addEventListener('click',()=>{D.focus=D.sel});

/* ---------- live conditions (Open-Meteo) ---------- */
const WMO={0:['Clear','sun'],1:['Mostly clear','sun'],2:['Partly cloudy','cloud'],3:['Overcast','cloud'],45:['Fog','fog'],48:['Fog','fog'],51:['Light drizzle','rain'],53:['Drizzle','rain'],55:['Heavy drizzle','rain'],56:['Freezing drizzle','rain'],57:['Freezing drizzle','rain'],61:['Light rain','rain'],63:['Rain','rain'],65:['Heavy rain','rain'],66:['Freezing rain','rain'],67:['Freezing rain','rain'],71:['Light snow','snow'],73:['Snow','snow'],75:['Heavy snow','snow'],77:['Snow grains','snow'],80:['Showers','rain'],81:['Showers','rain'],82:['Heavy showers','rain'],85:['Snow showers','snow'],86:['Snow showers','snow'],95:['Thunderstorm','storm'],96:['Thunderstorm, hail','storm'],99:['Thunderstorm, hail','storm']};
const WIC={sun:'<circle cx="32" cy="32" r="11" fill="#f5cf3a"/><g stroke="#f5cf3a" stroke-width="3" stroke-linecap="round"><path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M15 49l4-4M45 19l4-4"/></g>',cloud:'<path d="M20 46h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z" fill="rgba(255,255,255,.85)"/>',fog:'<g stroke="rgba(255,255,255,.8)" stroke-width="3" stroke-linecap="round"><path d="M12 26h40M8 34h44M14 42h36"/></g>',rain:'<path d="M20 38h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z" fill="rgba(255,255,255,.85)"/><g stroke="#8cc4f2" stroke-width="3" stroke-linecap="round"><path d="M24 44l-3 8M34 44l-3 8M44 44l-3 8"/></g>',snow:'<path d="M20 38h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z" fill="rgba(255,255,255,.85)"/><g fill="#fff"><circle cx="24" cy="48" r="2.5"/><circle cx="34" cy="52" r="2.5"/><circle cx="44" cy="48" r="2.5"/></g>',storm:'<path d="M20 36h26a10 10 0 0 0 0-20 14 14 0 0 0-27 3 9 9 0 0 0 1 17z" fill="rgba(255,255,255,.85)"/><path d="M34 38l-6 10h6l-4 10 10-14h-6l4-6z" fill="#f5cf3a"/>'};
const AQ=[[50,'Good','#5fe09a'],[100,'Moderate','#f5cf3a'],[150,'Unhealthy for sensitive groups','#ff9f43'],[200,'Unhealthy','#ff5c5c'],[300,'Very unhealthy','#b06bff'],[1e9,'Hazardous','#a0233a']];
const aqOf=v=>AQ.find(a=>v<=a[0]);
function tipFor(w,a){const t=w.current.apparent_temperature,code=w.current.weather_code,rain=Math.max(...(w.hourly.precipitation_probability||[0]).slice(0,4)),aqi=a?a.current.us_aqi:null,uv=w.current.uv_index;
 if(aqi!=null&&aqi>100)return['warn',`Air quality is ${aqOf(aqi)[1].toLowerCase()}. Take the shuttle instead of biking hard, and keep windows closed.`];
 if([95,96,99].includes(code))return['warn','Thunderstorms around. Take the shuttle or wait it out indoors.'];
 if(rain>=60)return['warn',`Rain likely in the next few hours (${rain}%). The shuttle is your friend.`];
 if(t<32)return['warn',`Feels like ${Math.round(t)}°F. Bundle up if you walk, and close doors and windows to save heat.`];
 if(t>90)return['warn',`Feels like ${Math.round(t)}°F. Walk in the shade, carry water, and keep blinds down to cut cooling.`];
 if(uv>=7)return['ok',`Good day to walk or bike. UV is high (${Math.round(uv)}), so wear sunscreen.`];
 return['ok','Good conditions to walk or bike instead of driving. Log it in My impact.']}
async function loadWeather(){
 const P=C.PLACES||[];const res=await Promise.all(P.map(async p=>{try{const [w,a]=await Promise.all([
  jget(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index,is_day&hourly=temperature_2m,precipitation_probability&forecast_hours=12&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York`),
  jget(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${p.lat}&longitude=${p.lon}&current=us_aqi,pm2_5,ozone&timezone=America%2FNew_York`).catch(()=>null)]);return{p,w,a}}catch(e){return{p,err:true}}}));
 $('#wxCards').innerHTML=res.map((r,i)=>{if(r.err)return `<div class="g t s6 rv in"><span class="lbl">${esc(r.p.name)}</span><p class="mute">Live conditions are unavailable right now.</p></div>`;
  const c=r.w.current,wm=WMO[c.weather_code]||['—','cloud'],aqi=r.a&&r.a.current?r.a.current.us_aqi:null,aq=aqi!=null?aqOf(aqi):null,tip=tipFor(r.w,r.a);
  return `<div class="g t s6 wx rv in"><div class="wxtop"><div><span class="lbl">${esc(r.p.name)} · ${new Date(c.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</span><div class="wxtemp">${Math.round(c.temperature_2m)}<small>°F</small></div><p class="mute">${wm[0]} · feels like ${Math.round(c.apparent_temperature)}°F · wind ${Math.round(c.wind_speed_10m)} mph · UV ${Math.round(c.uv_index||0)}</p></div><svg class="wxicon" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">${WIC[wm[1]]}</svg></div>
  ${aq?`<div><span class="aqi"><i style="background:${aq[2]}"></i>Air quality ${aqi} · ${aq[1]}</span> <span class="src">PM2.5 ${fmt(r.a.current.pm2_5,1)} µg/m³ · ozone ${fmt(r.a.current.ozone)} µg/m³</span></div>`:''}
  <div class="tip ${tip[0]==='warn'?'warn':''}">${esc(tip[1])}</div>
  <svg class="hourly" data-i="${i}" aria-label="Next 12 hours: temperature and chance of rain"></svg></div>`}).join('');
 res.forEach((r,i)=>{if(!r.err)drawHourly($(`.hourly[data-i="${i}"]`),r.w)});
 const h=res[0];if(h&&!h.err){const c=h.w.current,wm=WMO[c.weather_code]||['—'],aqi=h.a&&h.a.current?h.a.current.us_aqi:null;$('#hlTemp').innerHTML=`${Math.round(c.temperature_2m)}<small>°F</small>`;$('#hlCond').textContent=`${wm[0]} at Homewood`;$('#hlAir').textContent=aqi!=null?`Air quality ${aqi}, ${aqOf(aqi)[1].toLowerCase()}`:'';$('#hlTip').textContent=tipFor(h.w,h.a)[1];tempF=c.temperature_2m;$('#adWxT').textContent=Math.round(c.temperature_2m)+'°F · '+Math.round((c.temperature_2m-32)*5/9)+'°C';nowTick();$('#adWxC').textContent=wm[0]+' at Homewood';if(aqi!=null){const q=aqOf(aqi);const a=$('#adAq');a.textContent='AQI '+aqi;a.style.background=aqi<=50?'#5fe09a':aqi<=100?'#f5cf3a':aqi<=150?'#ff9a3c':'#ff5a5a'}}
 else{$('#hlCond').textContent='Live conditions unavailable';}
 window.__wx=res;
}
function drawHourly(svg,w){if(!svg)return;const W=svg.clientWidth||500,H=120,t=w.hourly.temperature_2m||[],pr=w.hourly.precipitation_probability||[],tm=w.hourly.time||[],n=t.length;if(!n)return;
 const lo=Math.min(...t)-2,hi=Math.max(...t)+2,x=i=>14+i*(W-28)/(n-1),y=v=>18+(hi-v)/(hi-lo)*(H-50);
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 svg.innerHTML=pr.map((p,i)=>`<rect x="${x(i)-5}" y="${H-22-p*.3}" width="10" height="${p*.3}" rx="3" fill="rgba(140,196,242,.55)"/>`).join('')+
 `<polyline points="${t.map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="#f5cf3a" stroke-width="2.5" stroke-linejoin="round"/>`+
 t.map((v,i)=>i%3===0?`<text x="${x(i)}" y="${y(v)-7}" fill="#fff" font-size="11" text-anchor="middle">${Math.round(v)}°</text><text x="${x(i)}" y="${H-6}" fill="rgba(255,255,255,.5)" font-size="10" text-anchor="middle">${new Date(tm[i]).toLocaleTimeString('en-US',{hour:'numeric'})}</text>`:'').join('')}
addEventListener('resize',()=>{(window.__wx||[]).forEach((r,i)=>{if(!r.err)drawHourly($(`.hourly[data-i="${i}"]`),r.w)})});

/* ---------- map (Leaflet) ---------- */
let map,bLayer,cLayer,shapes={};
function scoreColor(name){const r=rowsFor('7d').find(x=>x.name===name);if(!r||(GJ.live&&r.people<MIN))return['rgba(255,255,255,.35)',0];const all=rowsFor('7d').map(x=>x.kg),mx=Math.max(...all,1e-9);return r.kg/mx>.5?['#5fe09a',r]:['#8cc4f2',r]}
function initMap(){
 if(!window.L){$('#mapNote').textContent='Loading the map…';window.GJLeaflet().then(initMap,()=>{$('#mapNote').innerHTML='The map could not load. The list still works. <button type="button" class="sbtn sm" id="mapRetry">Try again</button>';$('#mapRetry').addEventListener('click',initMap)});return}
 if(map){map.invalidateSize();if(D.focus){focusB(D.focus);D.focus=null}return}
 const touch=matchMedia('(pointer:coarse)').matches;
 map=L.map('map',{scrollWheelZoom:false,zoomControl:true,dragging:!touch,tap:false}).setView([39.3299,-76.6205],16);
 if(touch){const b=document.createElement('button');b.type='button';b.className='maplock';b.textContent='Tap to move map';$('#map').appendChild(b);L.DomEvent.disableClickPropagation(b);
  b.addEventListener('click',()=>{const on=!map.dragging.enabled();on?map.dragging.enable():map.dragging.disable();b.textContent=on?'Done':'Tap to move map';b.classList.toggle('on',on)})}
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
 bLayer=L.layerGroup().addTo(map);cLayer=L.layerGroup();
 drawShapes();if(typeof drawPlaces==='function'){drawPlaces();markHere()}
 map.on('popupopen',e=>{const btn=e.popup.getElement().querySelector('[data-open]');if(btn)btn.addEventListener('click',()=>{location.hash='#buildings';setTimeout(()=>selectBuilding(btn.dataset.open),120)})});
 $('#lyrBld').addEventListener('change',e=>e.target.checked?bLayer.addTo(map):map.removeLayer(bLayer));
 $('#lyrBeps').addEventListener('change',e=>e.target.checked?cLayer.addTo(map):map.removeLayer(cLayer));
 map.on('click',()=>map.scrollWheelZoom.enable());
 if(D.focus){focusB(D.focus);D.focus=null}
}
function drawShapes(){if(!map||!window.L)return;const withGeo=D.buildings.filter(b=>b.lat);bLayer.clearLayers();cLayer.clearLayers();shapes={};
 const note=$('#mapNote');if(note)note.remove();
  const old=$('#map .mapnote.wait');if(old)old.remove();
 if(D.loaded&&!withGeo.length){const d=document.createElement('div');d.className='mapnote wait';d.style.pointerEvents='none';d.innerHTML='<span>Building outlines are being prepared from OpenStreetMap and will appear after the first daily data refresh.</span>';$('#map').appendChild(d)}
 withGeo.forEach(b=>{const [col]=scoreColor(b.name);const opt={color:col,weight:1.5,fillColor:col,fillOpacity:.45};
  const shp=b.poly&&b.poly.length>2?L.polygon(b.poly,opt):L.circleMarker([b.lat,b.lon],{...opt,radius:8});
  shp.bindPopup(()=>{const [,r]=scoreColor(b.name);return `<b>${esc(b.name)}</b><br><span style="color:rgba(255,255,255,.7)">${esc(b.type)} · ${esc(b.campus)}</span><br>${r?`${fmt(r.kg,1)} kg saved this week, estimated`:'No logs this week'}<br><button type="button" data-open="${esc(b.name)}">Open profile</button>`});
  shp.addTo(bLayer);shapes[b.name]=shp});
 D.covered.forEach(c=>{const P=c.properties||{},ub=P.ubid_combi,ad=P.first_addr,sq=P.mde_sf,ty=P.espm_prope;
  L.circleMarker([c.lat,c.lon],{radius:6,color:'#f5cf3a',weight:2,fillColor:'#f5cf3a',fillOpacity:.6}).bindPopup(`<b>Maryland BEPS covered building</b><br>${ad?esc(ad)+'<br>':''}${ty?esc(ty)+'<br>':''}${sq?fmt(+sq)+' sq ft (state estimate)<br>':''}${ub?'<span style="color:rgba(255,255,255,.6)">ID '+esc(ub)+'</span>':''}`).addTo(cLayer)});
 if(!D.covered.length)$('#lyrBeps').parentElement.title='The Maryland list loads after the first daily data refresh';
}
function focusB(name){const s=shapes[name];if(!s||!map)return;map.setView(s.getBounds?s.getBounds().getCenter():s.getLatLng(),18);s.openPopup()}
function styleMap(){if(!map)return;Object.entries(shapes).forEach(([n,s])=>{const [col]=scoreColor(n);s.setStyle({color:col,fillColor:col})})}

/* ---------- news ---------- */
function drawNews(){$('#news').innerHTML=D.news.length?D.news.slice(0,5).map(n=>`<a href="${esc(n.url)}" target="_blank" rel="noopener"><b>${esc(n.title)}</b><small>${esc(n.date?new Date(n.date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'')} · ${esc(n.source)}</small></a>`).join(''):'<p class="mute">No news loaded.</p>'}

/* ---------- reports ---------- */
function nextQuarterStart(){const d=new Date(),q=Math.floor(d.getMonth()/3);return new Date(d.getFullYear()+(q===3?1:0),(q+1)%4*3,1)}
function drawReportsNow(){const q=qOf(Date.now()),nx=nextQuarterStart();
 $('#qNowLbl').textContent=`${q.replace('-',' ')} so far`;
 const c=D.campus;let figs;
 if(GJ.live&&c)figs=[[fmt(c.kg_q,1),'kg CO₂e avoided'],[fmt(c.actions_q),'actions logged'],[fmt(c.people_q),'participants'],[fmt(c.buildings),'buildings']];
 else{const lt=localTotals(),kg=lt.reduce((a,r)=>a+r.kg_q,0),n=lt.reduce((a,r)=>a+r.actions_q,0);figs=[[fmt(kg,1),'kg avoided (this device)'],[fmt(n),'actions (this device)']]}
 $('#qNowFigs').innerHTML=figs.map(f=>`<div class="fig"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('');
 const days=Math.ceil((nx-Date.now())/864e5);
 $('#qNext').innerHTML=`The ${esc(q.replace('-',' '))} report publishes automatically on <b>${nx.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</b>, in <span class="count">${days} day${days===1?'':'s'}</span>.`+(GJ.live?'':' Campus totals switch on once the database is connected.')}
const DLI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
async function drawReports(){const Q=D.reports.quarters||[];
 if(!Q.length){$('#qList').innerHTML='';$('#qBody').innerHTML=`<div class="empty"><b>No reports published yet</b><span>The first report, for ${esc(qOf(Date.now()).replace('-',' '))}, publishes on ${nextQuarterStart().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}. It will appear here with a PDF and open CSV files.</span></div>`;return}
 $('#qList').innerHTML=Q.map((q,i)=>`<button type="button" data-q="${esc(q.quarter)}" aria-pressed="${i===0}">${esc(q.quarter.replace('-',' '))}</button>`).join('');
 $$('#qList button').forEach(b=>b.addEventListener('click',()=>{$$('#qList button').forEach(x=>x.setAttribute('aria-pressed',x===b));showQuarter(b.dataset.q)}));
 showQuarter(Q[0].quarter)}
async function showQuarter(q){const body=$('#qBody');body.innerHTML='<p class="mute">Loading…</p>';
 try{const s=await jget(`reports/${q}/summary.json`);const c=s.campus,base=`reports/${q}/`;const mx=Math.max(1e-9,...s.buildings.map(b=>b.kg_avoided));
  const ch=s.previous&&s.previous.kg_avoided?((c.kg_avoided-s.previous.kg_avoided)/s.previous.kg_avoided*100):null;
  body.innerHTML=`<div class="b" style="gap:12px;margin-top:8px">
   <div class="s12 figs" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="fig"><b>${fmt(c.kg_avoided,1)}</b><span>kg CO₂e avoided${ch!=null?` · ${ch>=0?'+':''}${ch.toFixed(0)}% vs previous`:''}</span></div><div class="fig"><b>${fmt(c.actions)}</b><span>actions</span></div><div class="fig"><b>${fmt(c.participants)}</b><span>participants</span></div><div class="fig"><b>${fmt(c.buildings)}</b><span>buildings</span></div></div>
   <div class="s7"><span class="lbl">Building leaderboard</span><div class="lb" style="margin-top:8px">${s.buildings.slice(0,10).map((b,i)=>`<div class="lbr" style="cursor:default"><span class="n">${i+1}</span><span class="nm">${esc(b.building)}<small>${b.participants} people · ${fmt(b.actions)} actions</small></span><span class="v">${fmt(b.kg_avoided,1)} kg</span><span class="tr"><i style="width:${(b.kg_avoided/mx*100).toFixed(1)}%"></i></span></div>`).join('')||'<p class="mute">No building reached the privacy threshold.</p>'}</div></div>
   <div class="s5"><span class="lbl">Top actions</span><div class="bars" style="margin-top:8px">${s.actions.slice(0,6).map(a=>`<div class="bar"><div class="lab"><span>${esc(a.label)}</span><b>${fmt(a.actions)}</b></div><div class="tr"><div class="fill g" style="width:${(a.actions/s.actions[0].actions*100).toFixed(1)}%"></div></div></div>`).join('')}</div></div>
   <div class="s12 dl"><a href="${base}report.pdf">${DLI}Report PDF</a><a href="${base}${s.files.buildings_csv}">${DLI}Buildings CSV</a><a href="${base}${s.files.actions_csv}">${DLI}Actions CSV</a>${s.files.schools_csv?`<a href="${base}${s.files.schools_csv}">${DLI}Schools CSV</a>`:''}<a href="${base}summary.json">${DLI}Summary JSON</a></div>
   <p class="src s12">Published ${esc(s.published)}. Buildings with fewer than ${s.min_participants} participants are merged into "Other" in the CSV.</p></div>`}
 catch(e){body.innerHTML='<p class="mute">This report could not be loaded.</p>'}}


/* ---------- charts (hand-drawn SVG, sized to their box) ---------- */
const EMH={2024:{s1:48738.583,stat:42421.149,mob:3799.737,fug:2517.697,s2m:70960.767,s2l:148905.499},2025:{s1:51331.247,stat:45390.552,mob:3626.649,fug:2314.046,s2m:63544.896,s2l:150602.41}};
const PATH=[[2008,100],[2022,43],[2024,40],[2025,38]],GOALP=[[2025,38],[2040,0]];
const WASTE=[[2008,21],[2020,30],[2022,33],[2024,37],[2025,37]],WGOAL=[[2025,37],[2030,50]];
function lineChart(svg,o){if(!svg||!svg.isConnected||!svg.closest('.view.on'))return;const W=svg.clientWidth||600,H=svg.clientHeight||230,pl=o.pl??40,pr=o.pr??18,pt=o.pt??18,pb=o.pb??28;
 const X=x=>pl+(x-o.x0)/(o.x1-o.x0)*(W-pl-pr),Y=y=>pt+(o.y1-y)/(o.y1-o.y0)*(H-pt-pb);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 let g='';(o.yt||[]).forEach(v=>{g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.07)"/><text x="${pl-8}" y="${Y(v)+4}" fill="rgba(255,255,255,.45)" font-size="11" text-anchor="end">${o.yf?o.yf(v):v}</text>`});
 (o.xt||[]).forEach(v=>{g+=`<text x="${X(v)}" y="${H-8}" fill="rgba(255,255,255,.45)" font-size="11" text-anchor="middle">${v}</text>`});
 (o.series||[]).forEach(se=>{const pts=se.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ');
  if(se.area)g+=`<polygon points="${X(se.pts[0][0])},${Y(o.y0)} ${pts} ${X(se.pts[se.pts.length-1][0])},${Y(o.y0)}" fill="${se.color}" opacity=".14"/>`;
  g+=`<polyline points="${pts}" fill="none" stroke="${se.color}" stroke-width="${se.w||2.5}" ${se.dash?'stroke-dasharray="6 7"':''} stroke-linecap="round" stroke-linejoin="round" class="${se.dash?'':'draw'}"/>`;
  if(se.dots!==false)se.pts.forEach(p=>{g+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" fill="#060e1a" stroke="${se.color}" stroke-width="2.5"/>`});
  (se.lab||[]).forEach(p=>{const pos=p[3]||'ar',below=pos[0]==='b',left=pos[1]==='l'||X(p[0])>W-70;g+=`<text x="${X(p[0])+(left?-9:9)}" y="${Y(p[1])+(below?20:-10)}" fill="#fff" font-size="12" font-weight="600" text-anchor="${left?'end':'start'}" paint-order="stroke" stroke="rgba(10,12,16,.85)" stroke-width="3">${p[2]}</text>`})});
 svg.innerHTML=g;
 svg.querySelectorAll('.draw').forEach(pl=>{if(reduce)return;const L=pl.getTotalLength();pl.style.strokeDasharray=L;pl.style.strokeDashoffset=L;pl.getBoundingClientRect();pl.style.transition='stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)';pl.style.strokeDashoffset=0})}
function spark(svg,vals,color){if(!svg||!svg.closest('.view.on'))return;const W=svg.clientWidth||160,H=38,mn=Math.min(...vals),mx=Math.max(...vals),r=mx-mn||1;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const pts=vals.map((v,i)=>[4+i*(W-8)/Math.max(1,vals.length-1),H-5-(v-mn)/r*(H-10)]);
 svg.innerHTML=`<polygon points="4,${H} ${pts.map(p=>p.join(',')).join(' ')} ${W-4},${H}" fill="${color}" opacity=".15"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/><circle cx="${pts[pts.length-1][0]}" cy="${pts[pts.length-1][1]}" r="3" fill="${color}"/>`}
function scopeChart(svg){if(!svg||!svg.closest('.view.on'))return;const W=svg.clientWidth||600,H=svg.clientHeight||230,yrs=[2024,2025],mx=130000,pl=52,pb=28,pt=14;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const Y=v=>pt+(1-v/mx)*(H-pt-pb),bw=Math.min(90,(W-pl)/5);let g='';
 [0,40000,80000,120000].forEach(v=>{g+=`<line x1="${pl}" x2="${W-10}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.07)"/><text x="${pl-8}" y="${Y(v)+4}" fill="rgba(255,255,255,.45)" font-size="11" text-anchor="end">${v/1000}k</text>`});
 yrs.forEach((yr,i)=>{const d=EMH[yr],cx=pl+(W-pl)*(i+.5)/2,x=cx-bw/2,y1=Y(d.s1),y2=Y(d.s1+d.s2m);
  g+=`<rect x="${x}" y="${y1}" width="${bw}" height="${Y(0)-y1}" rx="4" fill="#8cc4f2"/><rect x="${x}" y="${y2}" width="${bw}" height="${y1-y2-2}" rx="4" fill="#5fe09a"/>`+
  `<text x="${cx}" y="${y2-8}" fill="#fff" font-size="13" font-weight="600" text-anchor="middle">${fmt((d.s1+d.s2m)/1000,1)}k t</text><text x="${cx}" y="${H-8}" fill="rgba(255,255,255,.6)" font-size="12" text-anchor="middle">${yr}</text>`+
  `<text x="${x+bw+8}" y="${(y1+Y(0))/2+4}" fill="rgba(255,255,255,.6)" font-size="11">${fmt(d.s1/1000,1)}k</text><text x="${x+bw+8}" y="${(y1+y2)/2+4}" fill="rgba(255,255,255,.6)" font-size="11">${fmt(d.s2m/1000,1)}k</text>`});
 svg.innerHTML=g}
function drawYoY(){const tb=$('#yoy tbody');if(!tb||tb.dataset.done)return;tb.dataset.done=1;
 const R=[['Stationary combustion (boilers, power plant)','stat'],['Vehicles (mobile combustion)','mob'],['Refrigerant and other leaks (fugitive)','fug'],['Scope 1 total','s1',1],['Scope 2, market-based','s2m',1],['Scope 2, location-based (grid average)','s2l',1]];
 const mx=Math.max(...R.map(r=>EMH[2025][r[1]]));
 tb.innerHTML=R.map(r=>{const a=EMH[2024][r[1]],b=EMH[2025][r[1]],c=(b-a)/a*100;return `<tr class="${r[2]?'tot':''}"><td>${r[0]}</td><td data-l="2024">${fmt(a)}</td><td data-l="2025">${fmt(b)}</td><td data-l="Change" class="ch ${c<0?'up':'down'}">${c<0?'▼':'▲'} ${Math.abs(c).toFixed(1)}%</td><td class="vb"><i style="width:${(b/mx*100).toFixed(1)}%"></i></td></tr>`}).join('')}
function drawCharts(){
 lineChart($('#chPath'),{x0:2008,x1:2040,y0:0,y1:100,yt:[0,25,50,75,100],yf:v=>v+'%',xt:[2008,2016,2022,2030,2040],series:[{pts:PATH,color:'#5fe09a',area:true,lab:[[2008,100,'100%'],[2025,38,'38% in 2025','bl']]},{pts:GOALP,color:'#f5cf3a',dash:true,dots:false}]});
 scopeChart($('#chScope'));
 const wopt={x0:2008,x1:2030,y0:0,y1:60,yt:[0,20,40,60],yf:v=>v+'%',xt:[2008,2012,2016,2020,2024,2030],series:[{pts:WASTE,color:'#8cc4f2',area:true,lab:[[2008,21,'21%','ar'],[2025,37,'37% in 2025','al']]},{pts:WGOAL,color:'#f5cf3a',dash:true,dots:false,lab:[[2030,50,'Goal 50%','al']]}]};
 lineChart($('#chWaste'),wopt);lineChart($('#chWaste2'),wopt);
 spark($('#spEm'),[100,43,40,38],'#5fe09a');spark($('#spS'),[119.7,114.9],'#5fe09a');spark($('#spW'),[21,30,33,37,37],'#8cc4f2');
 drawYoY()}
let rT;addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(()=>{drawCharts();drawOverview()},150)});

/* ---------- overview widgets ---------- */
function drawOverview(){
 const d0=new Date();d0.setHours(0,0,0,0);d0.setDate(d0.getDate()-6);const wk=S.entries.filter(e=>e.t>=d0.getTime()),mine=wk.reduce((a,e)=>a+(e.kg||0),0);
 const ov=$('#ovMine');if(!ov)return;ov.textContent=fmt(mine,1);$('#ovStreak').textContent=streak();
 const com=GJ.live&&D.campus?+D.campus.kg_7d:mine;$('#kCom').innerHTML=`${fmt(com,1)}<small> kg</small>`;
 $('#kComD').textContent=GJ.live&&D.campus?`${fmt(D.campus.people_7d)} people · ${fmt(D.campus.actions_7d)} actions`:'This device (campus totals once connected)';
 const per=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);const k=dayKey(x);per.push(S.entries.filter(e=>dayKey(e.t)===k).reduce((a,e)=>a+(e.kg||0),0))}
 spark($('#spC'),D.daily&&D.daily.length>1?D.daily.slice(-14).map(r=>+r.kg):per,'#f5cf3a');
 const yl=Math.max(0,2040-new Date().getFullYear());$('#yrsBar').style.width=Math.min(100,(2040-2008-yl)/(2040-2008)*100).toFixed(0)+'%';
 const nx=nextQuarterStart(),days=Math.ceil((nx-Date.now())/864e5);$('#ovDays').innerHTML=`${days}<small> days</small>`;$('#ovNext').textContent=`Until the ${qOf(Date.now()).replace('-',' ')} report publishes on ${nx.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}.`;
 {const am=$('#adMine');if(am){am.textContent=fmt(mine,1);const pct=Math.min(100,mine/5*100);$('#adRing').setAttribute('stroke-dasharray',pct.toFixed(0)+' 100');const on=S.routines.filter(r=>r.on).length,st=streak();$('#adWeekD').textContent=S.entries.length?`${st}-day streak${on?' · '+on+' routine'+(on>1?'s':'')+' on autopilot':''} · goal 5 kg a week`:'Tap + to log your first action'}
 const an=$('#adNews');if(an)an.innerHTML=D.news.slice(0,3).map(n=>`<a href="${esc(n.url)}" target="_blank" rel="noopener"><b>${esc(n.title)}</b><small>${esc((n.source||'')+(n.date?' · '+new Date(n.date+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):''))}</small></a>`).join('')}
 $('#ovNews').innerHTML=D.news.slice(0,3).map(n=>`<a href="${esc(n.url)}" target="_blank" rel="noopener"><b>${esc(n.title)}</b><small>${esc(n.date?new Date(n.date+'T12:00').toLocaleDateString('en-US',{month:'short',year:'numeric'}):'')}</small></a>`).join('')||'<p class="mute">Loading…</p>'}
$('#ovQuick').innerHTML='<button type="button" class="sbtn sm logbtn" data-log>+ Log an action</button>';
$('#copyLink').addEventListener('click',async()=>{const u=location.href.split('?')[0];try{await navigator.clipboard.writeText(u);toast('Link copied: '+u.replace(/^https?:\/\//,''))}catch(e){toast(u)}});
GJ.on('change',drawOverview);

/* ---------- involved ---------- */
let oc='all';const FILT=[['all','All'],['hw','Homewood'],['sph','Public Health'],['med','Medicine'],['dc','SAIS'],['carey','Carey'],['eas','Eastern'],['any','All of JHU']];
$('#filt').innerHTML=FILT.map(f=>`<button type="button" data-c="${f[0]}" aria-pressed="${f[0]===oc}">${f[1]}</button>`).join('');
const ARR='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const host=u=>u.startsWith('mailto:')?'Email':u.includes('campusgroups')?'Hopkins Groups':u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0];
let gq='';
let gAll=false;
function drawOrgs(){const q=gq.trim().toLowerCase();const L=GROUPS.filter(o=>(oc==='all'||o[1]===oc)&&(!q||(o[0]+' '+o[2]).toLowerCase().includes(q)));
 const cap=!gAll&&!q&&L.length>10?8:L.length;
 $('#orgs').innerHTML=L.length?L.slice(0,cap).map(o=>{const hg=o[3].includes('campusgroups')&&!o[3].includes('/sga/');const jl=o[3].startsWith('mailto:')?'Email':o[3].includes('/sga/')?'How to join':hg?'Join':'Sign up';
 const links=[o[4]&&o[4]!==o[3]?`<a href="${esc(o[4])}" target="_blank" rel="noopener">Group page${ARR}</a>`:'',o[5]?`<a href="${esc(o[5])}" target="_blank" rel="noopener">Events${ARR}</a>`:''].join('');
 return `<div class="grp"><h3>${esc(o[0])}</h3><span class="gmeta">${OCAMP[o[1]]}${hg?'':' · '+host(o[3])}</span><a class="sbtn sm join" href="${esc(o[3])}" target="_blank" rel="noopener">${jl}${ARR}</a>
 <details><summary>About</summary><p>${esc(o[2])}</p>${links?`<div class="glinks">${links}</div>`:''}</details></div>`}).join('')+(cap<L.length?`<button type="button" class="sbtn sm ghost evmore" id="grpMore">Show all ${L.length} groups</button>`:''):'<p class="none">No group matches. Try another word or campus.</p>';
 {const m=$('#grpMore');if(m)m.addEventListener('click',()=>{gAll=true;drawOrgs()})}
 const c=$('#grpCount');if(c)c.textContent=GROUPS.length}
$('#grpQ').addEventListener('input',e=>{gq=e.target.value;drawOrgs()});
$$('#filt button').forEach(b=>b.addEventListener('click',()=>{oc=b.dataset.c;$$('#filt button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawOrgs()}));
drawOrgs();{const g=$('#bnGroups');if(g){g.dataset.to=GROUPS.length;g.textContent=GROUPS.length}}
addEventListener('claude:export',e=>e.detail.setRows('#orgs',GROUPS.map(o=>({Group:o[0],Campus:OCAMP[o[1]],About:o[2],Join:o[3],Page:o[4],Events:o[5]}))));

/* ---------- events (auto-refreshed daily from the Office calendar) ---------- */
let EVS=[],ef='all',evN=6;
const evDate=e=>new Date(e.start+(e.all_day?'T00:00':'')+(e.start.length>10?':00':''));
function gcal(e){const f=d=>d.replace(/[-:]/g,'').slice(0,13)+(d.length>10?'00':'');const st=e.all_day?e.start.replace(/-/g,''):f(e.start),en=e.all_day?e.end.replace(/-/g,''):f(e.end);
 return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(e.title)+'&dates='+st+'/'+en+'&ctz=America/New_York&details='+encodeURIComponent((e.register||e.url))+'&location='+encodeURIComponent(e.where)}
function upcoming(){const now=new Date();now.setHours(0,0,0,0);return EVS.filter(e=>new Date((e.all_day?e.end:e.end.slice(0,10))+'T23:59')>=now)}
function evRow(e,compact){const d=evDate(e),ongoing=e.all_day&&e.start<new Date().toISOString().slice(0,10);
 const mon=d.toLocaleDateString('en-US',{month:'short'}),day=d.getDate();
 const when=e.all_day?(ongoing?'On now · until '+new Date(e.end+'T00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'All day'):d.toLocaleDateString('en-US',{weekday:'short'})+' · '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
 const hop=/hopkins/i.test(e.category);
 return `<div class="ev${compact?' cmp':''}"><div class="evd"><b class="${ongoing?'now':''}">${ongoing?'Now':day}</b><span>${ongoing?'':mon}</span></div><div class="evb"><span class="evk${hop?' hop':''}">${hop?'Hopkins':'Community'} · ${esc(/^virtual$/i.test(e.where)?'Online':e.where)}</span><h4>${esc(e.title)}</h4><span class="evw">${esc(when)}</span>
 <div class="gact">${e.register?`<a class="sbtn sm join" href="${esc(e.register)}" target="_blank" rel="noopener">Register${ARR}</a>`:''}${compact?'':`<a class="sbtn sm ghost" href="${gcal(e)}" target="_blank" rel="noopener" aria-label="Add to Google Calendar" title="Add to calendar"><svg viewBox="0 0 24 24" aria-hidden="true" style="margin:0;width:16px;height:16px"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></a>`}<a class="sbtn sm ghost" href="${esc(e.url)}" target="_blank" rel="noopener">Details</a></div></div></div>`}
function drawEvents(){const el=$('#events');if(!el)return;const L=upcoming().filter(e=>ef==='all'||(ef==='hop')===/hopkins/i.test(e.category));
 el.innerHTML=L.length?L.slice(0,evN).map(e=>evRow(e)).join('')+(L.length>evN?`<button type="button" class="sbtn sm ghost evmore" id="evMore">Show ${Math.min(6,L.length-evN)} more of ${L.length-evN}</button>`:''):'<p class="mute">No upcoming events right now. The Office calendar is checked every morning.</p>';
 const mb=$('#evMore');if(mb)mb.addEventListener('click',()=>{evN+=6;drawEvents()});
 {const ae=$('#adEvents');if(ae){const U=upcoming().slice(0,6);ae.innerHTML=U.length?U.map(e=>evRow(e,true)).join(''):'<p class="mute">No events coming up.</p>'}}
 const ov=$('#ovEvents');if(ov){const U=upcoming().slice(0,3);ov.innerHTML=U.length?U.map(e=>evRow(e,true)).join(''):'<p class="mute">No events this week.</p>'}}
$$('#evFilt button').forEach(b=>b.addEventListener('click',()=>{ef=b.dataset.v;evN=6;$$('#evFilt button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawEvents()}));
fetch('data/events.json?v='+Date.now().toString().slice(0,-5)).then(r=>r.json()).then(j=>{EVS=(j.events||[]).sort((a,b)=>a.start<b.start?-1:1);{const n=upcoming().length,el=$('#bnEvents');if(el){el.dataset.to=n;el.textContent=n}}const u=$('#evUpd');if(u&&j.updated)u.textContent='Updated '+new Date(j.updated.length>10?j.updated.replace('Z',':00Z'):j.updated+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});drawEvents()}).catch(()=>{});


document.addEventListener('click',e=>{const sa=e.target.closest('a[href="#sources"]');if(sa){e.preventDefault();closeMenuIfOpen();if(document.documentElement.classList.contains('app')){openSheet($('#explore'));const d2=$('#explore .fsrc');if(d2){d2.open=true;setTimeout(()=>d2.scrollIntoView({block:'start'}),300)}return}const d=$('footer .fsrc');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}return}const b=e.target.closest('[data-log],[data-setup]');if(!b)return;e.preventDefault();if(b.hasAttribute('data-log'))openLog();else openSetup(1)});
function closeMenuIfOpen(){if(typeof setMenu==='function'&&!$('#menu').hidden)setMenu(false)}
/* ---------- departments ---------- */
const DEPTS=['Krieger School of Arts and Sciences','Whiting School of Engineering','Carey Business School','School of Education','Bloomberg School of Public Health','School of Medicine','School of Nursing','Peabody Institute','School of Advanced International Studies','School of Government and Policy','Applied Physics Laboratory','Sheridan Libraries','University staff and administration','Other'];
function fillDepts(){const o='<option value="">Not set</option>'+DEPTS.map(d=>`<option${d===S.dept?' selected':''}>${esc(d)}</option>`).join('');$('#myDept').innerHTML=o;$('#suDept').innerHTML=o}
fillDepts();
$('#myDept').addEventListener('change',e=>{GJ.setDept(e.target.value);toast(e.target.value?'Also counting for '+e.target.value:'School cleared')});

/* ---------- sheets ---------- */
const scrim=$('#scrim');let openSh=null;
let backTo=null;
function openSheet(el){if(!openSh)backTo=document.activeElement;if(openSh)openSh.hidden=true;$('#install').hidden=true;openSh=el;el.hidden=false;scrim.hidden=false;document.body.style.overflow='hidden';el.setAttribute('tabindex','-1');setTimeout(()=>el.focus({preventScroll:true}),50)}
function closeSheets(){const was=openSh;if(openSh)openSh.hidden=true;openSh=null;scrim.hidden=true;document.body.style.overflow='';if(was&&backTo&&backTo.isConnected&&backTo.focus)backTo.focus({preventScroll:true});backTo=null}
addEventListener('keydown',e=>{if(e.key!=='Tab'||!openSh)return;const f=[...openSh.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex="0"]')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1],c=document.activeElement;if(e.shiftKey&&(c===a||c===openSh)){e.preventDefault();z.focus()}else if(!e.shiftKey&&c===z){e.preventDefault();a.focus()}});
scrim.addEventListener('click',closeSheets);
$$('[data-close]').forEach(b=>b.addEventListener('click',closeSheets));
addEventListener('keydown',e=>{if(e.key==='Escape'&&openSh)closeSheets()});
/* swipe down to close */
$$('.bsheet').forEach(sh=>{let y0=null;sh.addEventListener('touchstart',e=>{if(sh.scrollTop<=0)y0=e.touches[0].clientY},{passive:true});sh.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy>0)sh.style.transform=`translate(-50%,${dy}px)`},{passive:true});sh.addEventListener('touchend',e=>{if(y0==null)return;const dy=parseFloat((sh.style.transform.match(/,\s*([\d.]+)px/)||[0,0])[1]);sh.style.transform='';y0=null;if(dy>110)closeSheets()})});

/* ---------- quick-log sheet ---------- */
const IC={walk:'<path d="M13 4a1.5 1.5 0 1 0 0-.01M9 21l2-6 3 3v3M10 12l1-4 4 3 3 1M11 8l-3 2-1 3"/>',bike:'<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9H8M13 9l-2 8"/>',bus:'<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M7 20v-3M17 20v-3"/>',tram:'<rect x="6" y="3" width="12" height="14" rx="2"/><path d="M6 11h12M9 20l-2 1M15 20l2 1M10 7h4"/>',leaf:'<path d="M5 19c0-8 6-14 15-14-1 9-7 15-15 14zM5 19l7-7"/>',cup:'<path d="M7 4h10l-1 16H8zM6.5 8h11"/>',compost:'<path d="M12 3c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z"/>',sort:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',food:'<path d="M6 3v8a3 3 0 0 0 6 0V3M9 3v18M17 3c-2 2-2 6 0 8v10"/>',used:'<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',bag:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>'};
function usualMi(){const r=S.routines.find(r=>r.entry&&r.entry.k==='trip');return r?+(r.entry.mi/(r.round?2:1)).toFixed(1):1}
function lsItems(){const mi=usualMi();return [
 ['Walked','walk',{k:'trip',mode:'walk',mi}],['Biked','bike',{k:'trip',mode:'bike',mi}],['Shuttle','bus',{k:'trip',mode:'shuttle',mi}],
 ['MTA bus','tram',{k:'trip',mode:'transit',mi}],['Plant meal','leaf',{k:'meal',p:'beans'}],['Reusable cup','cup',{k:'habit',h:'cup'}],
 ['Composted','compost',{k:'habit',h:'compost'}],['Sorted waste','sort',{k:'habit',h:'sort'}],['Free food','food',{k:'habit',h:'ffa'}],
 ['Secondhand','used',{k:'habit',h:'used'}],['Lights off','bolt',{k:'habit',h:'lights'}],['Own bag','bag',{k:'habit',h:'bag'}]]}
/* one-tap tiles on My impact: the six everyday ones, then everything else in the sheet */
function logItem(it){if(log({...it[2]}))buzz(12)}
const QPICK=['Walked','Shuttle','Plant meal','Reusable cup','Composted'];
function drawQuick(){const L=lsItems(),el=$('#quick');if(!el)return;
 el.innerHTML=QPICK.map(n=>{const it=L.find(x=>x[0]===n);return `<button type="button" data-n="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[it[1]]}</svg><span>${n}</span></button>`}).join('')+'<button type="button" data-log><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>More</span></button>';
 $$('#quick [data-n]').forEach(b=>b.addEventListener('click',()=>logItem(lsItems().find(x=>x[0]===b.dataset.n))))}
drawQuick();
function openLog(){if(!S.building){openSetup(1);return}
 $('#lsBuilding').textContent=S.building;
 $('#lsGrid').innerHTML=lsItems().map((it,i)=>{const e=it[2],kg=e.k==='trip'?e.mi+' mi':e.k==='meal'?'meal':'habit';return `<button type="button" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[it[1]]}</svg><span>${it[0]}</span><small class="hb">${kg}</small></button>`}).join('');
 $$('#lsGrid button').forEach(b=>b.addEventListener('click',()=>{logItem(lsItems()[+b.dataset.i]);closeSheets()}));
 const on=S.routines.filter(r=>r.on).length;$('#lsRoutine').textContent=on?`${on} routine${on>1?'s':''} on. We ask you each day and count only a yes. Trips use your usual ${usualMi()} mi.`:'Tip: set up routines once and confirm your usual week with one tap.';
 openSheet($('#logSheet'))}
$('#fab').addEventListener('click',openLog);
$('#lsSetup').addEventListener('click',()=>openSetup(1));

/* ---------- one-time setup ---------- */
const DN=['Su','Mo','Tu','We','Th','Fr','Sa'];let suStep=1,suDays=[1,2,3,4,5];
function openSetup(step){suStep=step||1;
 $('#suBuilding').innerHTML=$('#myBuilding').innerHTML;$('#suBuilding').value=S.building;$('#suDept').value=S.dept;
 const tr=S.routines.find(r=>r.id==='commute');if(tr){$('#suMode').value=tr.entry.mode;$('#suMiles').value=(tr.entry.mi/(tr.round?2:1)).toFixed(1);$('#suRound').checked=!!tr.round;suDays=[...tr.days];$('#suBase').value=tr.entry.base||''}else $('#suBase').value=S.usual.trip||'';
 $('#suCup').checked=S.routines.some(r=>r.id==='cup'&&r.on);$('#suPlant').checked=S.routines.some(r=>r.id==='plant'&&r.on);$('#suCompost').checked=S.routines.some(r=>r.id==='compost'&&r.on);
 drawDays();showStep();openSheet($('#setup'))}
function drawDays(){$('#suDays').innerHTML=DN.map((d,i)=>`<button type="button" data-d="${i}" aria-pressed="${suDays.includes(i)}">${d}</button>`).join('');$$('#suDays button').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.d;suDays=suDays.includes(d)?suDays.filter(x=>x!==d):[...suDays,d].sort();drawDays()}))}
function showStep(){$$('#setup .step').forEach(st=>st.hidden=+st.dataset.s!==suStep);$('#suStep').textContent=`Step ${suStep} of 3 · asked once`;$('#suTitle').textContent=['Where do you count?','Your usual commute','Everyday habits'][suStep-1];$('#suBack').style.visibility=suStep>1?'visible':'hidden';$('#suNext').textContent=suStep<3?'Next':'Save and finish'}
$('#suBack').addEventListener('click',()=>{if(suStep>1){suStep--;showStep()}});
$('#suNext').addEventListener('click',()=>{
 if(suStep===1&&!$('#suBuilding').value){toast('Pick a building to continue');$('#suBuilding').focus();return}
 if(suStep<3){suStep++;showStep();return}
 GJ.setBuilding($('#suBuilding').value);GJ.setDept($('#suDept').value);$('#myBuilding').value=S.building;$('#myDept').value=S.dept;
 const R=[];const mode=$('#suMode').value,mi=Math.min(50,Math.max(.1,+$('#suMiles').value||.8)),round=$('#suRound').checked;
 if(mode&&suDays.length)R.push({id:'commute',on:true,days:suDays,round,label:`${MODE[mode]} to campus${round?' and back':''}, ${(round?mi*2:mi).toFixed(1)} mi`,entry:{k:'trip',mode,mi:+(round?mi*2:mi).toFixed(1),base:$('#suBase').value||undefined}});
 if($('#suCup').checked)R.push({id:'cup',on:true,days:[1,2,3,4,5],label:'Reusable cup or bottle',entry:{k:'habit',h:'cup'}});
 if($('#suPlant').checked)R.push({id:'plant',on:true,days:[1,2,3,4,5],label:'Plant-based lunch',entry:{k:'meal',p:'beans'}});
 if($('#suCompost').checked)R.push({id:'compost',on:true,days:[0,1,2,3,4,5,6],label:'Composted or sorted food waste',entry:{k:'habit',h:'compost'}});
 if($('#suBase').value)S.usual.trip=$('#suBase').value;if(!S.since)S.since=dayKey(new Date());GJ.setRoutines(R);S.setupDone=true;GJ.save();closeSheets();
 toast(R.length?'All set. We will ask you each day and count only a yes.':'All set.')});
$('#editSetup').addEventListener('click',()=>openSetup(1));
function renderRoutines(){const el=$('#routines');if(!el)return;
 el.innerHTML=S.routines.length?S.routines.map((r,i)=>`<label class="sw"><span>${esc(r.label)}<small>${r.days.length===7?'Every day':r.days.length===5&&!r.days.includes(0)&&!r.days.includes(6)?'Weekdays':r.days.map(d=>DN[d]).join(' ')} · ${r.entry.k==='habit'?'habit':esc(verdict(r.entry))}</small></span><input type="checkbox" data-i="${i}" ${r.on?'checked':''} aria-label="${esc(r.label)} on or off"></label>`).join(''):'<p class="mute">No routines yet. Set up your usual week once, then confirm it with one tap a day.</p>';
 $$('#routines input').forEach(c=>c.addEventListener('change',()=>{S.routines[+c.dataset.i].on=c.checked;GJ.save();toast(c.checked?'Routine on':'Routine paused')}))}
GJ.on('change',renderRoutines);renderRoutines();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){renderAsk();$('#twhen').max=dayKey(new Date())}});

/* ---------- widget builder ---------- */
const BASE=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');
const PUB='https://sahiljangra12.github.io/jhu-sustainability-app/';
const ROOT=/^https?:/.test(BASE)&&!/claudeusercontent|claude\.ai/.test(BASE)?BASE:PUB;
const WS={scope:'campus',item:'',size:'m',theme:'dark'};const WSZ={s:[320,180],m:[360,320],l:[680,380]};
function wUrl(){const q=new URLSearchParams({scope:WS.scope,size:WS.size,theme:WS.theme});if(WS.scope!=='campus'&&WS.item)q.set('name',WS.item);return ROOT+'widget.html?'+q}
function wDraw(){const f=$('#wItemF');f.hidden=WS.scope==='campus';
 if(WS.scope!=='campus'){const list=WS.scope==='building'?D.buildings.filter(b=>b.type!=='campus').map(b=>b.name).sort():DEPTS;if(!list.includes(WS.item))WS.item=(WS.scope==='building'?S.building:S.dept)||list[0]||'';$('#wItem').innerHTML=list.map(n=>`<option${n===WS.item?' selected':''}>${esc(n)}</option>`).join('')}
 const u=wUrl(),[w,h]=WSZ[WS.size];$('#wFrame').src=u;$('#wFrame').width=w;$('#wFrame').height=h;$('#wPrev').classList.toggle('light',WS.theme==='light');
 $('#wCode').value=`<iframe src="${u}" width="${w}" height="${h}" style="border:0;max-width:100%" title="Green Jays sustainability widget" loading="lazy"></iframe>`;$('#wOpen').href=u;
 const dq=new URLSearchParams();if(WS.scope==='building'&&WS.item)dq.set('building',WS.item);if(WS.scope==='dept'&&WS.item)dq.set('dept',WS.item);$('#dOpen').href=ROOT+'display.html'+(dq+''?'?'+dq:'')}
$('#wScope').addEventListener('change',e=>{WS.scope=e.target.value;WS.item='';wDraw()});$('#wItem').addEventListener('change',e=>{WS.item=e.target.value;wDraw()});
$$('#wSize button').forEach(b=>b.addEventListener('click',()=>{WS.size=b.dataset.v;$$('#wSize button').forEach(x=>x.setAttribute('aria-pressed',x===b));wDraw()}));
$$('#wTheme button').forEach(b=>b.addEventListener('click',()=>{WS.theme=b.dataset.v;$$('#wTheme button').forEach(x=>x.setAttribute('aria-pressed',x===b));wDraw()}));
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch(e){toast('Select and copy the text')}}
$('#wCopy').addEventListener('click',()=>{$('#wCode').select();copyText($('#wCode').value,'Embed code copied')});
$('#dCopy').addEventListener('click',()=>copyText($('#dOpen').href,'Lobby screen link copied'));

/* ---------- install as an app ---------- */
let deferredPrompt=null;const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function insDismissed(){try{return +localStorage.getItem('gj.insX')>Date.now()}catch(e){return false}}
let visits=0;try{visits=+localStorage.getItem('gj.visits')||0;if(!sessionStorage.getItem('gj.s')){sessionStorage.setItem('gj.s','1');visits++;localStorage.setItem('gj.visits',visits)}}catch(e){}
let insReady=false;
function showInstall(){insReady=true;if(insDismissed()||standalone)return;if(!(S.entries.length||visits>=2))return;if(openSh||!['home','tracker'].includes(current)){setTimeout(showInstall,8000);return}$('#install').hidden=false;try{localStorage.setItem('gj.insX',Date.now()+3*864e5)}catch(e){}}
GJ.on('change',()=>{if(insReady&&S.entries.length===1)setTimeout(showInstall,2500)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;setTimeout(showInstall,6000)});
if(!standalone&&isIOS&&!insDismissed()){setTimeout(()=>{$('#insText').textContent='Tap the Share button, then “Add to Home Screen”. It opens like an app.';$('#insBtn').hidden=true;showInstall()},6000)}
$('#insBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice.catch(()=>{});deferredPrompt=null;$('#install').hidden=true});
$('#insX').addEventListener('click',()=>{$('#install').hidden=true;try{localStorage.setItem('gj.insX',Date.now()+30*864e5)}catch(e){}});
addEventListener('appinstalled',()=>{$('#install').hidden=true;toast('Green Jays installed')});
if('serviceWorker' in navigator&&location.protocol==='https:'&&/github\.io$/.test(location.hostname)){navigator.serviceWorker.register('sw.js').catch(()=>{})}


/* ---------- Find green spots (OpenStreetMap + JHU drop-offs, refreshed daily) ---------- */
const PG={bin:'<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/>',recycle:'<path d="M7 9l3-5 3 5M17 15l-3 5-3-5M4 15h6M20 15h-3l-3-5"/>',compost:'<path d="M12 3c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z"/>',water:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',bikepark:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M13 8l-2 8"/>',bikefix:'<path d="M14 6a4 4 0 0 0 4 6l-8 8-2-2 8-8a4 4 0 0 0-2-4z"/>',ev:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',fridge:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>',market:'<path d="M4 10h16l-1-5H5zM5 10v10h14V10M10 20v-5h4v5"/>',garden:'<path d="M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>',reuse:'<path d="M5 4h10l4 4v12H5zM9 12h6M9 16h6"/>',bus:'<rect x="5" y="3" width="14" height="14" rx="2"/><path d="M5 11h14M8 20v-3M16 20v-3"/>'};
const PCAT=[['bin','Trash bins','#aab2c0'],['recycle','Recycling','#4d9bf0'],['compost','Food scrap drop-off','#2fb571'],['water','Water refill','#6fd3f5'],['bikepark','Bike parking','#c9b8ff'],['bikefix','Bike repair','#a98bff'],['ev','EV charging','#f5cf3a'],['fridge','Community fridge','#ff9a6b'],['market','Farmers market','#ffbe76'],['garden','Community & public gardens','#8be09b'],['reuse','Free libraries & reuse','#f0a6ff'],['bus','Bus stops','#e8edf3']];
const PC=Object.fromEntries(PCAT.map(c=>[c[0],c]));
const FROM={hw:[39.3299,-76.6205],eb:[39.2970,-76.5925],pea:[39.2975,-76.6155]};
let PLACES=[],pOn=new Set(['bin','recycle','compost','water']),pLayer=null,here=null;
const pin=(c,sz)=>`<span class="pin" style="background:${PC[c][2]}"><svg viewBox="0 0 24 24">${PG[c]}</svg></span>`;
function dist(a,b){const R=6371e3,r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]),h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function pName(p){const t=p.tags||{};if(t.name&&!/^\d+$/.test(t.name))return t.name;const n=PC[p.cat][1];return p.cat==='bin'?(t.waste&&/recycl/.test(t.waste)?'Trash and recycling bin':'Trash bin'):p.cat==='bikepark'?'Bike rack'+(t.capacity?' · '+t.capacity+' spots':''):p.cat==='water'?'Water fountain'+(t.bottle==='yes'?' · bottle filler':''):p.cat==='reuse'?'Little free library':n.replace(/s$/,'')}
function pDetail(p){const t=p.tags||{},o=[];if(t.opening_hours)o.push(t.opening_hours==='24/7'?'Open 24/7':t.opening_hours);if(t.access==='customers')o.push('customers only');if(t.access==='private')o.push('private');if(t.access==='permit')o.push('permit holders');if(t.fee==='no')o.push('free');if(t.fee==='yes')o.push('paid');if(t.covered==='yes')o.push('covered');if(t.location==='indoor'||t.level&&t.level!=='0')o.push('indoors or garage level '+(t.level||''));if(t.route_ref)o.push('routes '+t.route_ref.replace(/;/g,', '));if(t.operator&&p.cat!=='bus')o.push(t.operator);return o.join(' · ')}
function pPopup(p){const t=p.tags||{};const d=pDetail(p);const dir=`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking`;
 const fix=p.src==='OSM'&&/^[nw]\d+$/.test(p.id)?`https://www.openstreetmap.org/${p.id[0]==='n'?'node':'way'}/${p.id.slice(1)}`:'';
 return `<div class="ppop"><b>${esc(pName(p))}</b><small>${esc(PC[p.cat][1])}${d?' · '+esc(d):''}</small>${t.note?`<p>${esc(t.note)}</p>`:''}<div class="pl"><a href="${dir}" target="_blank" rel="noopener">Walking directions</a>${t.website?`<a href="${esc(t.website)}" target="_blank" rel="noopener">Info</a>`:''}${fix?`<a href="${fix}" target="_blank" rel="noopener">Wrong or missing? Fix on OSM</a>`:''}</div></div>`}
function drawChips(){const cnt={};PLACES.forEach(p=>cnt[p.cat]=(cnt[p.cat]||0)+1);
 $('#pchips').innerHTML=PCAT.filter(c=>cnt[c[0]]).map(c=>`<button type="button" data-c="${c[0]}" aria-pressed="${pOn.has(c[0])}"><i style="background:${c[2]}"></i>${c[1]} <b>${cnt[c[0]]}</b></button>`).join('');
 $$('#pchips button').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.c;pOn.has(c)?pOn.delete(c):pOn.add(c);b.setAttribute('aria-pressed',pOn.has(c));drawPlaces();drawNear()}))}
function drawPlaces(){if(!map||!window.L||!PLACES.length)return;if(pLayer)map.removeLayer(pLayer);pLayer=L.layerGroup();
 PLACES.filter(p=>pOn.has(p.cat)).forEach(p=>{L.marker([p.lat,p.lon],{icon:L.divIcon({className:'pmark',html:pin(p.cat),iconSize:[28,28],iconAnchor:[14,14]}),title:pName(p),keyboard:true}).bindPopup(pPopup(p)).addTo(pLayer)});pLayer.addTo(map)}
function drawNear(){const el=$('#nearList');if(!el)return;{const o=origin();$('.closest .ct').textContent='Closest to '+(o.kind==='gps'?'you':o.label)}const from=origin().pt;
 const L2=PLACES.filter(p=>pOn.has(p.cat)&&p.cat!=='bus'||pOn.has('bus')&&p.cat==='bus').map(p=>({p,d:dist(from,[p.lat,p.lon])})).sort((a,b)=>a.d-b.d);
 const pick=[];const per={};for(const x of L2){per[x.p.cat]=(per[x.p.cat]||0)+1;if(per[x.p.cat]<=2)pick.push(x);if(pick.length>=9)break}
 el.innerHTML=pick.length?pick.map(({p,d})=>`<button type="button" class="near" data-id="${esc(p.id)}">${pin(p.cat)}<b>${esc(pName(p))}</b><small>${esc([pName(p).toLowerCase().includes(PC[p.cat][1].toLowerCase().replace(/s$/,'').split(' ')[0])?'':PC[p.cat][1],pDetail(p)||p.campus].filter(Boolean).join(' · '))}</small><em>${d<322?Math.round(d*3.281/10)*10+' ft':(d/1609).toFixed(1)+' mi'}<span>${Math.max(1,Math.round(d/80))} min walk</span></em></button>`).join(''):'<p class="mute">Pick a category above.</p>';
 $$('#nearList .near').forEach(b=>b.addEventListener('click',()=>{const p=PLACES.find(x=>x.id===b.dataset.id);if(!p)return;if(map){$('#mapCard').scrollIntoView({behavior:'smooth',block:'center'});map.setView([p.lat,p.lon],18);setTimeout(()=>{pLayer&&pLayer.eachLayer(m=>{const ll=m.getLatLng();if(ll.lat===p.lat&&ll.lng===p.lon)m.openPopup()})},450)}else window.open(`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking`,'_blank')}))}
/* where "near" is measured from: your phone's location, else your building, else a campus */
let hereMark=null,fromPicked=false;
function myBld(){const b=S.building&&D.buildings.find(x=>x.name===S.building&&x.lat);return b?[b.lat,b.lon]:null}
function origin(){if(here)return{pt:here,label:'you',kind:'gps'};const v=$('#findFrom').value;if(v==='bld'&&myBld())return{pt:myBld(),label:S.building,kind:'bld'};const k=FROM[v]?v:'hw';return{pt:FROM[k],label:{hw:'Homewood',eb:'East Baltimore',pea:'Peabody'}[k],kind:'campus'}}
function fillFrom(){const sel=$('#findFrom');const cur=sel.value;const has=!!myBld();
 sel.innerHTML=(here?'<option value="gps">From where you are</option>':'')+(has?`<option value="bld">From ${esc(S.building)}</option>`:'')+'<option value="hw">From Homewood</option><option value="eb">From East Baltimore</option><option value="pea">From Peabody</option>';
 sel.value=here?'gps':(fromPicked&&cur&&[...sel.options].some(o=>o.value===cur)&&cur!=='gps')?cur:(has?'bld':'hw')}
function markHere(){if(!map||!here||!window.L)return;if(hereMark)hereMark.setLatLng(here);else hereMark=L.circleMarker(here,{radius:7,color:'#fff',weight:3,fillColor:'#4d9bf0',fillOpacity:1}).addTo(map).bindTooltip('You are here')}
function locate(quiet){if(!navigator.geolocation){if(!quiet)toast('Location is not available on this device');return}if(!quiet)toast('Finding you…');
 navigator.geolocation.getCurrentPosition(pos=>{here=[pos.coords.latitude,pos.coords.longitude];try{sessionStorage.setItem('gj.here',JSON.stringify(here))}catch(e){}fillFrom();$('#nearMe').classList.add('on');drawNear();drawNearHome();markHere();if(map&&!quiet)map.setView(here,17);if(!quiet)toast('Showing what is closest to you')},
 err=>{if(quiet)return;if(err&&err.code===1)openLoc('denied');else toast('Couldn’t find you right now. Using '+origin().label+' instead.')},{enableHighAccuracy:true,timeout:10000,maximumAge:120000})}
$('#findFrom').addEventListener('change',e=>{fromPicked=true;if(e.target.value!=='gps'){here=null;$('#nearMe').classList.remove('on');fillFrom()}drawNear();drawNearHome();if(map)map.setView(origin().pt,16)});
$('#nearMe').addEventListener('click',()=>askLocation());
/* if the person already allowed location for this site, use it without asking again */
try{const h=JSON.parse(sessionStorage.getItem('gj.here')||'null');if(h)here=h}catch(e){}
if(navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'geolocation'}).then(st=>{if(st.state==='granted')locate(true)}).catch(()=>{});
/* "Near you" on the Today screen: the closest spot of each everyday kind */
const NEARKINDS=['bin','recycle','compost','water','bikepark','fridge'];
function drawNearHome(){const el=$('#adNear');if(!el||!PLACES.length)return;const o=origin();
 const cards=NEARKINDS.map(c=>{let best=null,bd=1e12;for(const p of PLACES){if(p.cat!==c)continue;const d=dist(o.pt,[p.lat,p.lon]);if(d<bd){bd=d;best=p}}return best&&bd<3200?{p:best,d:bd}:null}).filter(Boolean);
 el.innerHTML=cards.map(({p,d})=>`<button type="button" class="adnear" data-id="${esc(p.id)}">${pin(p.cat)}<b>${esc({bin:'Bin',recycle:'Recycling',compost:'Compost',water:'Water refill',bikepark:'Bike rack',fridge:'Free fridge'}[p.cat]||PC[p.cat][1])}</b><span>${d<322?Math.round(d*3.281/10)*10+' ft':(d/1609).toFixed(1)+' mi'} · ${Math.max(1,Math.round(d/80))} min</span><small>${esc(pName(p))}</small></button>`).join('')||'<p class="mute">Nothing mapped close by yet.</p>';
 $('#adNearFrom').textContent=o.kind==='gps'?'Near you':'Near '+o.label;
 {const nb=$('#adNearBtn');nb.classList.toggle('on',o.kind==='gps');nb.querySelector('span').textContent=o.kind==='gps'?'Using your location':'Use my location'}
 $$('#adNear .adnear').forEach(b=>b.addEventListener('click',()=>focusPlace(b.dataset.id)))}
function focusPlace(id){const p=PLACES.find(x=>x.id===id);if(!p)return;if(!pOn.has(p.cat)){pOn.add(p.cat);drawChips();drawPlaces()}location.hash='#mapCard';
 setTimeout(()=>{if(!map)return;map.setView([p.lat,p.lon],18);setTimeout(()=>{pLayer&&pLayer.eachLayer(m=>{const ll=m.getLatLng();if(ll.lat===p.lat&&ll.lng===p.lon)m.openPopup()})},450)},500)}
$('#adNearBtn').addEventListener('click',()=>askLocation());
GJ.on('change',()=>{fillFrom();drawNear();drawNearHome()});
fetch('data/places.json?v='+Date.now().toString().slice(0,-5)).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;PLACES=j.places||[];fillFrom();drawChips();drawNear();drawPlaces();drawNearHome();markHere();
 const n=PLACES.filter(p=>p.cat!=='bus').length;{const el=$('#bnSpots');if(el){el.dataset.to=n;el.textContent=n}}const u=j.updated?new Date(j.updated.replace('Z',':00Z')).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';$('#placesSrc').textContent=`${n} green spots from OpenStreetMap contributors and JHU's official food-scrap drop-offs${u?', updated '+u:''}. OpenStreetMap is volunteer-mapped, so some bins or fountains may be missing: tap a spot to fix it. Your location stays on this device.`}).catch(()=>{});

/* ---------- app mode: header, explore sheet, home groups ---------- */
const appMQ=matchMedia('(max-width:760px),(display-mode:standalone)');
/* spatial UI: one layout everywhere; on wide screens the app floats as a window with a side tab ornament */
const wideMQ=matchMedia('(min-width:761px)');
wideMQ.addEventListener&&wideMQ.addEventListener('change',e=>{document.documentElement.classList.toggle('wide',e.matches);if(map)setTimeout(()=>map.invalidateSize(),250);setTimeout(drawCharts,250)});
{const mn=$('.main'),ah=$('#apphead');if(mn&&ah)mn.prepend(ah)}
const TABS=['home','campus','tracker','involved'];
const KICK={campus:'Student life',classes:'Schedule and deadlines',shuttles:'Live arrivals',food:'Dining',whatson:'This week',health:'Care and support',services:'Offices',places:'Directions',safety:'Help, any time',howto:'Step by step',live:'Weather · map · news',involved:'Groups and events',tracker:'Activities and estimates',lab:'Campus as a Living Lab',insights:'Targets and trends',living:'Proposal, not started',review:'Proposed study, simulated data',pilot:'Proposed, not started',station:'Sorting help',ask:'Rule-based, with sources',methods:'How numbers are made',data:'Freshness and limits',footprint:'Campus data',waste:'Campus data',buildings:'Leaderboards',guide:'Which bin?',reports:'Open data',office:'For the Office'};
function greet(){const h=new Date().getHours();return h<5?'Good night':h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
function appHead(h){const pg=PAGES[h]||['',''];const home=h==='home';
 $('#ahKick').textContent=home?greet()+(S.building?' · '+S.building:''):(KICK[h]||pg[0]);
 $('#ahTitle').textContent=home?'Today':({places:'Directions',howto:'Guides',live:'Map',involved:'Community',tracker:'My impact',living:'Living Lab',ask:'Ask',insights:'Performance',data:'Data',waste:'Waste & food',footprint:'Emissions',reports:'Reports',office:'For the Office'})[h]||pg[1];
 {const v=$('#v-'+h);if(v&&!v.querySelector(':scope>h2.vh')){const e=document.createElement('h2');e.className='vh';e.textContent=$('#ahTitle').textContent+': details';v.prepend(e)}}
 $('#ahBack').hidden=TABS.includes(h);$('#ahNow').hidden=!home;nowTick()}
let hops=0;addEventListener('hashchange',()=>hops++);
$('#ahBack').addEventListener('click',()=>{if(hops>0){hops-=2;history.back()}else location.hash=LIFE.includes(current)?'#campus':'#home'});
$('#ahExplore').addEventListener('click',()=>openSheet($('#explore')));$('#barMore').addEventListener('click',()=>{buzz(6);openSheet($('#explore'))});
$$('[data-find]').forEach(b=>b.addEventListener('click',()=>{buzz(6);closeSheets();window.GJCampus&&window.GJCampus.search()}));
$$('#explore .extile').forEach(a=>a.addEventListener('click',()=>closeSheets()));
$$('.appbar a,#fab').forEach(a=>a.addEventListener('click',()=>buzz(6)));
$('#ahShare').addEventListener('click',async()=>{const u=location.href.split('?')[0];try{if(navigator.share){await navigator.share({title:document.title,url:u});return}await navigator.clipboard.writeText(u);toast('Link copied')}catch(e){}});
addEventListener('scroll',()=>$('#apphead').classList.toggle('sc',scrollY>8),{passive:true});
$('.main').addEventListener('scroll',e=>$('#apphead').classList.toggle('sc',e.target.scrollTop>8),{passive:true});
/* spatial: light that follows the pointer, gentle tilt, and a background that shifts with you */
(()=>{if(reduce)return;const R=document.documentElement,gz=$('#gaze'),bg=$('.glassbg');
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const HOV='.adcard,.adhero,.adq>*,.adnear,.adstat,.adgrp,.extile,.g.tile-link,.g.kpi,.sbtn,.appbar a,.fab,.ahbtn,.ahback,.adnews a,.ev,.near,.pchip,.chip';
 const TILT='.adcard,.adq>*,.adnear,.adstat,.adgrp,.extile,.g.tile-link,.g.kpi,.ev';
 let el=null,tl=null,px=0,py=0,raf=0;
 function paint(){raf=0;if(bg)bg.style.setProperty('--px',(px*-14).toFixed(1)+'px'),bg.style.setProperty('--py',(py*-10).toFixed(1)+'px');
  if(!el||!fine.matches){gz.classList.remove('on');return}const r=el.getBoundingClientRect();if(!r.width){gz.classList.remove('on');return}
  const cs=getComputedStyle(el);Object.assign(gz.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:cs.borderRadius});
  gz.style.zIndex=el.closest('.bsheet')?'63':el.closest('.appbar')?'52':'49';gz.classList.add('on')}
 function req(){if(!raf)raf=requestAnimationFrame(paint)}
 addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;
  const t=e.pointerType==='mouse'?e.target.closest(HOV):null;
  if(t!==el){el=t}
  if(el){const r=el.getBoundingClientRect();gz.style.setProperty('--mx',(e.clientX-r.left)+'px');gz.style.setProperty('--my',(e.clientY-r.top)+'px')}
  const k=e.pointerType==='mouse'&&R.classList.contains('wide')?e.target.closest(TILT):null;
  if(tl&&tl!==k){tl.style.transform='';tl.classList.remove('tilt')}tl=k;
  if(tl){const r=tl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,m=Math.min(1,220/Math.max(r.width,r.height));
   tl.classList.add('tilt');tl.style.transform=`perspective(900px) rotateX(${(-y*5*m).toFixed(2)}deg) rotateY(${(x*6*m).toFixed(2)}deg) translateZ(6px)`}
  req()},{passive:true});
 document.addEventListener('pointerleave',()=>{el=null;if(tl){tl.style.transform='';tl.classList.remove('tilt');tl=null}req()});
 addEventListener('scroll',req,{passive:true,capture:true});
 addEventListener('deviceorientation',e=>{if(e.gamma==null||fine.matches)return;px=Math.max(-.5,Math.min(.5,e.gamma/60));py=Math.max(-.5,Math.min(.5,(e.beta-45)/60));req()},{passive:true});
})();
{const f=$('footer .fcard');if(f)$('#exAbout').appendChild(f.cloneNode(true))}
{const g=$('#adGroups');if(g){g.innerHTML=GROUPS.filter(o=>o[3].includes('campusgroups')&&!o[3].includes('/sga/')).slice(0,8).map(o=>`<div class="adgrp"><small>${OCAMP[o[1]]}</small><b>${esc(o[0])}</b><a class="sbtn sm join" href="${esc(o[3])}" target="_blank" rel="noopener">Join${ARR}</a></div>`).join('');$('#adGroupsN').textContent=GROUPS.length}}
GJ.on('change',()=>{if(current==='home')appHead('home')});
/* ---------- shared with the student-life side (campus/ui.js) ---------- */
window.GJApp={openBuilding(n){location.hash='#buildings';setTimeout(()=>selectBuilding(n),160)},$,$$,esc,fmt,toast,openSheet,closeSheets,saveFile,P,savePrefs,D,jget,dayKey,get places(){return PLACES},get events(){return upcoming()},PCAT,dist,origin,focusPlace,ITEMS,LABEL,CNAME,GROUPS,PAGES,VIEWS,LIFE,HABITS,sort:(q,c)=>{$('#q').value=q;if(c)$('#campus').value=c;sortItem()},get current(){return current},reveal,setCampus(v){const f=$('#findFrom');if([...f.options].some(o=>o.value===v)){f.value=v;fromPicked=true;drawNear();drawNearHome()}}};
window.GJUI={closeSheets,
 setSchool(d){if(d&&!S.dept){GJ.setDept(d);fillDepts()}},
 sortBin(item){location.hash='#guide';setTimeout(()=>{$('#q').value=item;sortItem();$('#q').scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'})},reduce?60:420)},
 search(q){const w=q.toLowerCase().split(/\s+/).filter(Boolean),hit=t=>w.every(x=>t.toLowerCase().includes(x));
  const extra={guide:'recycle compost trash sort garbage',tracker:'log badges challenges streak carbon footprint',live:'weather air quality map news water refill bike rack ev charging',footprint:'carbon co2 climate energy electricity',waste:'dining transport diversion',buildings:'leaderboard ranking school department',involved:'groups clubs volunteer internship grant funding living lab newsletter earth',reports:'data csv pdf download',office:'widget lobby screen embed'};
  const pages=Object.entries(PAGES).filter(([h,p])=>h!=='home'&&hit(p[1]+' '+p[2]+' '+(extra[h]||''))).map(([h,p])=>({href:'#'+h,t:p[1],d:p[2],icon:LIFE.includes(h)?'arrow':'leaf'}));
  const bins=ITEMS.filter(i=>hit(i[0]+' bin')).slice(0,5).map(i=>({href:'#guide',bin:i[0],t:'Which bin: '+i[0],d:i[2]||'See where it goes on your campus',icon:'trash'}));
  const groups=GROUPS.filter(o=>hit(o[0])).slice(0,4).map(o=>({href:'#involved',t:o[0],d:'Green group · '+OCAMP[o[1]],icon:'users'}));
  return[...pages.slice(0,6),...bins,...groups]}};
/* the Living Lab card drops its date once the first deadline has passed */
{const el=$('#llWhen');if(el&&Date.now()>new Date('2027-01-30T05:00Z'))el.textContent='Rolling applications, while funds last'}
/* ---------- boot ---------- */
$('#yrsLeft').textContent=Math.max(0,2040-new Date().getFullYear());
preview();renderTracker();drawBoard();drawReportsNow();drawOverview();
route();
(async()=>{
 const [bj,cj,nj,rj]=await Promise.all([jget('data/buildings.json').catch(()=>null),jget('data/covered_buildings.json').catch(()=>null),jget('data/news.json').catch(()=>null),jget('reports/index.json').catch(()=>null)]);
 D.buildings=(bj&&bj.buildings)||[];D.loaded=true;D.covered=(cj&&cj.buildings)||[];D.news=(nj&&nj.items)||[];D.reports=rj||{quarters:[]};
 $('#newsSrc').textContent=nj&&nj.updated?'From the Office of Climate & Sustainability news page · updated '+new Date(nj.updated.length>10?nj.updated.replace('Z',':00Z'):nj.updated).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'From the Office of Climate & Sustainability news page.';
 fillBuildingSelect();if(PLACES.length){fillFrom();drawNear();drawNearHome()}drawNews();drawReports();drawBoard();drawOverview();wDraw();renderAsk();renderUsual();renderGoal();

 
 if(map)drawShapes();else if(current==='live')initMap();
 refreshTotals();
})();
loadWeather();setInterval(loadWeather,15*60000);

/* ---------- Settings ---------- */
function openSettings(){fillSettings();openSheet($('#settings'))}
function fillSettings(){
 $('#stBld').textContent=S.building||'Choose your building';
 $('#stBldV').textContent=S.building?(S.dept||''):'Choose';
 const n=(S.routines||[]).length;$('#stRtV').textContent=n?n+' on':'Off';
 $('#stLoc').checked=!!P.loc&&typeof here!=='undefined'&&!!here;$('#stSolid').checked=document.documentElement.classList.contains('solid');$('#stTod').checked=P.tod!==false;$('#stCalm').checked=!!P.calm;$('#stHap').checked=P.hap!==false;$('#stHc').checked=!!P.hc;{let pl=null;try{pl=JSON.parse(localStorage.getItem('bjb-profile')||'null')}catch(e){}$('#stPlV').textContent=pl?'Edit':'Set up'}
 $$('#stTheme button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===(P.theme||'dark'))));$('#stAsk').checked=P.ask!==false;$('#stGame').checked=P.game!==false;$('#stShare').checked=GJ.live&&S.share;$('#stShareD').textContent=GJ.live?'Off unless you turn it on':'Not available yet: no campus database';
 $$('#stText button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===(P.text||0))));
 $$('#settings [data-st="erase"]').forEach(b=>b.disabled=!S.entries.length&&!S.building&&!Object.keys(localStorage).some(k=>k.startsWith('bjb-')))}
$('#ahMe').addEventListener('click',()=>{buzz(6);openSettings()});
$('#settings').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;const k=b.dataset.st;
 if(k==='plan'||k==='sos'||k==='student'){closeSheets();k==='student'?window.GJCampus.settings():window.GJCampus.open(k)}
 else if(k==='bld')openSetup(1);
 else if(k==='rout')openSetup(2);
 else if(k==='export')exportLog();
 else if(k==='erase'){if(!confirm('Erase your classes, deadlines, plan, log, building, routines and settings on this device? This cannot be undone.'))return;
  window.GJCampus&&window.GJCampus.erase();try{['greenjay.v1','greenjay.v1.bak','greenjay.v1.corrupt','gj.recent'].forEach(k=>localStorage.removeItem(k));if(window.GJShell)window.GJShell.eraseLab();localStorage.removeItem(PREF_KEY);sessionStorage.clear()}catch(e){}location.hash='#home';location.reload()}});
function exportLog(){if(!S.entries.length){toast('Nothing logged yet');return}const cols=['date','kind','what','miles','compared_with','status','actual_kg_co2e','baseline_kg_co2e','estimated_saving_kg_co2e','kind_of_result','factor_ids','method_version','self_reported','building','school'];
 const q=v=>{v=v==null?'':String(v);if(/^[=+\-@]/.test(v)&&isNaN(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},n3=v=>v==null?'':v.toFixed(4);
 const rows=S.entries.map(x=>{const r=IMP.safe(x);return[dayKey(x.t),x.k,x.mode||x.h||x.p||'',x.mi??'',x.base||'',x.status||'confirmed',n3(r.actual),n3(r.baseline),n3(r.avoided),r.kind,r.factors.join(' '),r.method,'yes',x.building||'',x.dept||'']});
 saveFile('green-jays-log.csv',[cols.join(','),...rows.map(r=>r.map(q).join(','))].join('\n'),'text/csv');toast('Entries downloaded')}
function saveFile(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function setPref(k,v){P[k]=v;savePrefs();applyPrefs();buzz(5)}
function applyPrefs(){const R=document.documentElement;
 R.classList.toggle('calm',!!P.calm);if(P.solid!=null)R.classList.toggle('solid',!!P.solid);R.classList.toggle('big',!!P.text);R.classList.toggle('hc',!!P.hc);
 reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||!!P.calm;tod()}
$('#stLoc').addEventListener('change',e=>{if(e.target.checked){e.target.checked=false;askLocation();return}setPref('loc',false);if(false);else if(typeof here!=='undefined'){here=null;try{sessionStorage.removeItem('gj.here')}catch(_){}$('#nearMe').classList.remove('on');fillFrom();drawNear();drawNearHome()}});
$('#stTod').addEventListener('change',e=>setPref('tod',e.target.checked));
$('#stCalm').addEventListener('change',e=>setPref('calm',e.target.checked));
$('#stSolid').addEventListener('change',e=>setPref('solid',e.target.checked));
$('#stTheme').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P.theme=b.dataset.v;savePrefs();window.GJTheme(P.theme);fillSettings();setTimeout(drawCharts,60);GJ.emit('theme')});
$('#stAsk').addEventListener('change',e=>{P.ask=e.target.checked;savePrefs();renderAsk()});$('#stGame').addEventListener('change',e=>{P.game=e.target.checked;savePrefs();document.documentElement.classList.toggle('nogame',!P.game)});
$('#stShare').addEventListener('change',e=>{if(!GJ.live){e.target.checked=false;toast('The campus database is not connected yet, so nothing can be shared.');return}GJ.setShare(e.target.checked);toast(e.target.checked?'New and confirmed entries will be shared':'Sharing is off')});
$('#stHc').addEventListener('change',e=>setPref('hc',e.target.checked));
$('#stHap').addEventListener('change',e=>{P.hap=e.target.checked;savePrefs();buzz(10)});
$('#stText').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setPref('text',+b.dataset.v);fillSettings();setTimeout(drawCharts,200)});
GJ.on('change',()=>{if(!$('#settings').hidden)fillSettings()});
if(P.loc&&typeof locate==='function')locate(true);

/* ---------- icons that draw themselves and react ---------- */
var ICONSEL='.appbar svg,.adq svg,.extile svg,.strow>i svg,.ahbtn svg,.ahback svg,.lsgrid svg,.pin svg';
function prepIcons(root){(root||document).querySelectorAll(ICONSEL).forEach(svg=>svg.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse').forEach(el=>{if(!el.hasAttribute('pathLength'))el.setAttribute('pathLength','1')}))}
function drawIcons(root){if(reduce||!root)return;prepIcons(root);root.querySelectorAll('.adq svg,.extile svg,.strow>i svg,.lsgrid svg').forEach((svg,i)=>{svg.classList.remove('draw');void svg.getBoundingClientRect();svg.style.setProperty('--dd',(i%12)*45+'ms');svg.classList.add('draw');clearTimeout(svg._dt);svg._dt=setTimeout(()=>svg.classList.remove('draw'),1500)})}
prepIcons();
$$('.appbar a').forEach(a=>a.addEventListener('click',()=>{const s=a.querySelector('svg');if(!s||reduce)return;s.classList.remove('pop');void s.getBoundingClientRect();s.classList.add('pop')}));
['explore','settings','logSheet'].forEach(id=>{const el=$('#'+id);if(el)new MutationObserver(()=>{if(!el.hidden)drawIcons(el)}).observe(el,{attributes:true,attributeFilter:['hidden']})});
document.addEventListener('change',e=>{const r=e.target.closest('.strow');const i=r&&r.querySelector('i');if(!i||reduce)return;i.classList.remove('boing');void i.offsetWidth;i.classList.add('boing')});

/* ---------- live date and temperature beside "Today" ---------- */
var tempF=null;
function nowTick(){const d=$('#ahDate');if(!d)return;
 d.textContent=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'America/New_York'}).format(new Date());
 $('#ahTemp').textContent=tempF==null||document.body.classList.contains('home')?'':Math.round(tempF)+'°F · '+Math.round((tempF-32)*5/9)+'°C'}
nowTick();setInterval(nowTick,30000);
if(window.ResizeObserver){const ah=$('#apphead');new ResizeObserver(()=>{if(!ah.classList.contains('sc'))document.documentElement.style.setProperty('--ahh',ah.offsetHeight+'px')}).observe(ah)}
/* ---------- slogans ---------- */
const SLOGANS=['A smarter campus. A greener future.','Small habits. A greener Hopkins.','Every bin counts.','Walk more. Waste less.','Your campus. Your climate.','Net zero by 2040 starts today.','Green is a habit, not a hashtag.','Refill. Reuse. Repeat.','Be the jay that greens the quad.'];
(()=>{const el=$('#adSlogan');if(!el)return;let i=(new Date().getDate()+new Date().getMonth()*31)%SLOGANS.length;el.textContent=SLOGANS[i];
 if(reduce)return;setInterval(()=>{if(document.hidden||current!=='home')return;el.classList.add('out');setTimeout(()=>{i=(i+1)%SLOGANS.length;el.textContent=SLOGANS[i];el.classList.remove('out')},420)},7000)})();

/* ---------- location: ask with a clear popup first ---------- */
async function locState(){try{if(navigator.permissions&&navigator.permissions.query)return (await navigator.permissions.query({name:'geolocation'})).state}catch(e){}return 'prompt'}
async function askLocation(){buzz(6);if(typeof here!=='undefined'&&here){openLoc('on');return}
 if(!navigator.geolocation){openLoc('none');return}
 const st=await locState();if(st==='granted'){P.loc=true;savePrefs();locate(false);return}openLoc(st==='denied'?'denied':'ask')}
function openLoc(mode){const ios=/iP(hone|ad|od)/.test(navigator.userAgent),pwa=matchMedia('(display-mode: standalone)').matches;
 const T={ask:['Find what’s closest to you','Green Jays can measure the walk to the nearest bin, compost drop-off, water refill and bike rack from where you are right now.','Allow location'],
  denied:['Location is turned off for this site',ios?(pwa?'Open the Settings app › Privacy & Security › Location Services, and turn on location for Safari Websites. Then tap Try again.':'Tap “aA” in Safari’s address bar › Website Settings › Location › Allow. Then tap Try again.'):'Click the icon at the left of the address bar, set Location to Allow, then tap Try again.','Try again'],
  on:['Using your location','Distances in Near you and on the map are measured from where you are. Nothing leaves this device.','Stop using my location'],
  none:['Location isn’t available','This browser can’t share a location. Distances are measured from your building instead.','OK']}[mode];
 $('#locTitle').textContent=T[0];$('#locText').textContent=T[1];$('#locAllow').textContent=T[2];
 $('#locPts').hidden=mode!=='ask';$('#locNo').hidden=mode==='none';$('#locNo').textContent=mode==='on'?'Keep it on':'Not now';
 $('#locSheet').dataset.mode=mode;openSheet($('#locSheet'))}
$('#locAllow').addEventListener('click',()=>{const m=$('#locSheet').dataset.mode;closeSheets();
 if(m==='on'){here=null;P.loc=false;savePrefs();try{sessionStorage.removeItem('gj.here')}catch(e){}$('#nearMe').classList.remove('on');if(hereMark&&map){map.removeLayer(hereMark);hereMark=null}fillFrom();drawNear();drawNearHome();toast('Location off. Using '+origin().label+'.');return}
 if(m==='none')return;P.loc=true;savePrefs();locate(false)});

/* ---------- light that follows the time of day (Baltimore time) ---------- */
function tod(){const R=document.documentElement;if(P.tod===false){delete R.dataset.tod;return}
 const hr=+new Intl.DateTimeFormat('en-US',{hour:'numeric',hour12:false,timeZone:'America/New_York'}).format(new Date())%24;
 R.dataset.tod=hr>=5&&hr<8?'dawn':hr>=8&&hr<17?'day':hr>=17&&hr<20?'dusk':'night'}
tod();setInterval(tod,10*60*1000);

/* ---------- numbers that count up when they come into view ---------- */
(()=>{if(reduce||!('IntersectionObserver' in window))return;
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);const el=en.target;
  const node=[...el.childNodes].find(n=>n.nodeType===3&&/\d/.test(n.nodeValue));if(!node)return;
  const m=node.nodeValue.match(/^([^\d−-]*)([−-]?)([\d,]*\.?\d+)(.*)$/);if(!m)return;
  const end=parseFloat(m[3].replace(/,/g,'')),dec=(m[3].split('.')[1]||'').length,comma=m[3].includes(','),t0=performance.now(),D=900;
  const fmt=v=>{let x=v.toFixed(dec);if(comma)x=Number(x).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});return m[1]+m[2]+x+m[4]};
  (function step(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,4);node.nodeValue=fmt(end*e);if(k<1)requestAnimationFrame(step);else node.nodeValue=m[0]})(t0)}),{threshold:.6});
 $$('.kv,.adstat b').forEach(el=>{if(!el.id)io.observe(el)})})();

/* ---------- launch ---------- */
(()=>{const R=document.documentElement,L=$('#launch');if(!R.classList.contains('launching')){L&&L.remove();return}
 try{sessionStorage.setItem('gj.l','1')}catch(e){}
 const go=()=>{R.classList.add('launched');setTimeout(()=>{R.classList.remove('launching','launched');L&&L.remove()},700)};
 if(reduce)return go();setTimeout(go,520)})();
}
