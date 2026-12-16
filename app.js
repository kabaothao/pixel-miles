"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem("pixelMiles." + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { localStorage.setItem("pixelMiles." + key, JSON.stringify(value)); }
};

/* Trails: core starter set. Amenities/lighting are NOT asserted unless verified in notes.
   Expand this array later with Kay's Bestie Tips and checked source links. */
const TRAILS = [
  {name:"Gateway State Trail", city:"St. Paul to Stillwater", area:"Twin Cities", tags:["winter","parking","long run"], note:"Long paved route from Phalen Lake toward Stillwater, popular for weekend long runs. Bathroom, water, plowing and lighting: check before you go."},
  {name:"Lake Phalen", city:"St. Paul", area:"Twin Cities", tags:["winter","parking","loop"], note:"Lighting varies. Bathroom, water and winter conditions: check before you go."},
  {name:"Lake Nokomis", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","loop","short run"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Bde Maka Ska", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","loop"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Lake Harriet", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","loop"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Minnehaha Falls / Minnehaha Creek", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking"], note:"Ice and footing can change fast near falls/creek. Bathroom, water and lighting: check before you go."},
  {name:"West River Parkway", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","river"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Midtown Greenway", city:"Minneapolis", area:"Twin Cities", tags:["winter","lit","parking"], note:"Lighting verified in earlier research. Bathroom, water and winter conditions: check before you go."},
  {name:"Black Dog / Minnesota River area", city:"Burnsville", area:"South Metro", tags:["winter","parking"], note:"South-metro river option. Bathroom, water, plowing and lighting: check before you go."},
  {name:"Lebanon Hills Regional Park", city:"Eagan / Apple Valley", area:"South Metro", tags:["winter","parking","trails"], note:"Trail footing varies. Bathroom, water and lighting: check before you go."},
  {name:"Hyland Lake Park Reserve", city:"Bloomington", area:"South Metro", tags:["winter","parking","loop"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Elm Creek Park Reserve", city:"Maple Grove", area:"Twin Cities", tags:["winter","parking","long run"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Duluth Lakewalk", city:"Duluth", area:"Duluth", tags:["winter","parking","Grandma's"], note:"Lake wind can feel much colder. Bathroom, water, plowing and lighting: check before you go."},
  {name:"Willard Munger State Trail", city:"Duluth area", area:"Duluth", tags:["winter","parking","long run"], note:"Bathroom, water, plowing and lighting: check before you go."}
];

const PROMPTS = ["Smallest win today?","How did it feel, honestly?","What are you proud of?","Why do you run, today?","What did your body ask for?","One kind sentence to yourself?","What made you smile mid-run?","Hard part, and how you handled it?","What do you need tonight: fuel, water, sleep?","Dear Future Me, remember this feeling…"];
const NOVA_LINES = ["Showing up and staying consistent means so much.","You went out there and you did this.","I believe in you so much in your running.","Listening to your body is training too.","Patient early. Courage late.","Keep showing up. I'm proud of you."];

const AFFIRMATIONS = {
  "Race morning":["Patient early. Courage late.","You trained for this. Breathe, fuel, begin.","Your only job is the next mile."],
  "Night before":["Rest is training. Sleep is part of the plan.","You do not need to earn tomorrow tonight.","Lay it out, breathe out, lights out."],
  "Deep training":["Consistency is quietly building you.","Tired legs can still be honest legs.","One workout at a time."],
  "Hard day":["Hard does not mean you are failing.","You can go slower and still keep going.","Be kind to the runner you are today."],
  "Sad day":["You do not have to fix the whole day. Just this mile.","Feelings can ride along. They do not drive.","You are still here. That counts."],
  "Nervous":["Nerves mean you care. Channel them gently.","Breathe in calm. Breathe out hurry.","You have done hard things before."],
  "Tired legs":["Fuel, water, sleep. Then decide.","Recovery is where adaptation lives.","Easy is a pace, not a weakness."],
  "Doubt":["Doubt is a thought, not a verdict.","Look at how far showing up has carried you.","Keep showing up. I believe in you."],
  "Long run":["Fuel early. Smile at mile one.","Chunk it: next gel, next corner, next song.","Strong is built slowly."],
  "Rest-day guilt":["Rest is not quitting. Rest is training.","Your body is doing invisible work.","Tomorrow-you says thank you."],
  "Winter / dark":["Layers, light, reflective. You planned for this.","Dark miles still count.","Warm heart, careful feet."],
  "Joy":["This is why you run. Soak it in.","Happy miles are real training too.","Let it feel good. You earned this feeling."]
};

function showTab(id) {
  $$(".tab").forEach((el) => el.classList.toggle("active", el.id === "tab-" + id));
  $$(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === id));
  window.scrollTo({top: 0, behavior: "smooth"});
}
$$(".tabs button").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
$$("[data-go]").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.go)));

const dayIndex = Math.floor(Date.now() / 86400000);
const allAffirmations = Object.values(AFFIRMATIONS).flat();
$("#dailyAffirmation").textContent = allAffirmations[dayIndex % allAffirmations.length];
$("#dailyPrompt").textContent = PROMPTS[dayIndex % PROMPTS.length];
$("#writePrompt").textContent = PROMPTS[dayIndex % PROMPTS.length];
$("#novaLine").textContent = NOVA_LINES[dayIndex % NOVA_LINES.length];

const nameInput = $("#nameInput");
nameInput.value = store.get("name", "");
function renderName() {
  const name = nameInput.value.trim();
  $("#novaGreeting").innerHTML = name ? `<strong>Hi ${escapeHtml(name)}, I'm Nova — I'm so happy you're here.</strong>` : "<strong>Hi, I'm Nova — I'm so happy you're here.</strong>";
  $("#feelingQ").textContent = name ? `How are you feeling today, ${name}?` : "How are you feeling today?";
}
nameInput.addEventListener("input", () => { store.set("name", nameInput.value.trim()); renderName(); });
renderName();

function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

let activeFilter = "all";
function trailMatches(t, q) {
  const hay = `${t.name} ${t.city} ${t.area} ${t.tags.join(" ")} bathroom water parking winter lit dark`.toLowerCase();
  const filterOk = activeFilter === "all" || t.area === activeFilter || t.tags.includes(activeFilter);
  return filterOk && (!q || q.toLowerCase().split(/\s+/).every((w) => hay.includes(w)));
}
function trailCard(t) {
  return `<article class="trail"><h3>${escapeHtml(t.name)}</h3><p class="muted">${escapeHtml(t.city)} · ${escapeHtml(t.area)}</p>
  <div class="badges"><span>Bathroom: check</span><span>Water: check</span><span>Parking: check</span><span>Winter: check</span><span>${t.tags.includes("lit") ? "Lit: verified earlier" : "Lighting: check / assume dark"}</span></div>
  <p>${escapeHtml(t.note)}</p></article>`;
}
function renderTrails() {
  const q = $("#trailSearch").value.trim();
  const list = TRAILS.filter((t) => trailMatches(t, q));
  $("#trailList").innerHTML = list.length ? list.map(trailCard).join("") : "<p>No trail matched. Try a city or “winter”.</p>";
  const tc = $("#trailCount"); if (tc) tc.textContent = `${list.length} of ${TRAILS.length} trails — results update as you type.`;
}
$("#trailSearch").addEventListener("input", renderTrails);
$$(".filters button").forEach((b) => b.addEventListener("click", () => {
  activeFilter = b.dataset.filter;
  $$(".filters button").forEach((x) => x.classList.toggle("active", x === b));
  renderTrails();
}));
renderTrails();

$("#homeSearch").addEventListener("input", (e) => {
  const q = e.target.value.trim();
  if (!q) { $("#homeResults").innerHTML = ""; return; }
  const list = TRAILS.filter((t) => trailMatches(t, q)).slice(0, 4);
  $("#homeResults").innerHTML = list.length ? list.map(trailCard).join("") + `<button class="primary" onclick="document.querySelector('[data-tab=trails]').click()">See all trails</button>` : "<p>No match yet. Try Duluth, winter, or parking.</p>";
});

function winterAdvice(temp) {
  if (temp < 0) return "Below 0°F feels-like: thermal base, insulated tights or double layer, windproof jacket, balaclava/hat, mittens over gloves, wool socks, traction, headlamp. Shorten if fingers/toes go numb.";
  if (temp < 20) return "0–19°F: thermal long sleeve, mid layer, wind jacket, insulated tights, hat + ear cover, mittens, wool socks, traction if icy.";
  if (temp < 32) return "20–31°F: long sleeve base, light jacket or vest, tights, hat/headband, gloves, wool or synthetic socks.";
  if (temp < 41) return "32–40°F: long sleeve or tee + arm sleeves, light jacket you can tie/vent, tights or capris, light gloves/headband as needed.";
  if (temp < 51) return "41–50°F: tee or light long sleeve, shorts/capris/tights by preference, light gloves optional. This range fools people — dress for mile two.";
  return "Above 50°F: tee/tank and shorts for most runners, sunscreen, water plan for longer runs.";
}
function renderWinter() { $("#winterResult").textContent = winterAdvice(Number($("#tempInput").value)); }
$("#tempBtn").addEventListener("click", renderWinter);
renderWinter();

let calmMood = "Race morning", calmIndex = 0;
const moodGrid = $("#moodGrid");
Object.keys(AFFIRMATIONS).forEach((mood) => {
  const b = document.createElement("button");
  b.textContent = mood;
  b.addEventListener("click", () => { calmMood = mood; calmIndex = 0; renderCalm(); });
  moodGrid.appendChild(b);
});
function renderCalm() { $("#calmText").textContent = AFFIRMATIONS[calmMood][calmIndex % AFFIRMATIONS[calmMood].length]; }
$("#calmNext").addEventListener("click", () => { calmIndex++; renderCalm(); });
$("#calmSpeak").addEventListener("click", () => {
  if (!("speechSynthesis" in window)) { $("#calmText").textContent += " (Voice is not supported in this browser.)"; return; }
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance($("#calmText").textContent));
});
renderCalm();

let breathTimer = null;
$("#breathBtn").addEventListener("click", () => {
  const box = $("#breathBox");
  if (breathTimer) { clearInterval(breathTimer); breathTimer = null; box.textContent = "Tap start"; box.style.transform = "scale(1)"; $("#breathBtn").textContent = "Start breathing"; return; }
  const phases = [["Breathe in · 4", "scale(1.18)"], ["Hold · 4", "scale(1.18)"], ["Breathe out · 4", "scale(1)"], ["Hold · 4", "scale(1)"]];
  let i = 0;
  const step = () => { box.textContent = phases[i % 4][0]; box.style.transform = phases[i % 4][1]; i++; };
  step(); breathTimer = setInterval(step, 4000);
  $("#breathBtn").textContent = "Stop breathing";
});

let selectedMood = "";
$$("#moodChips button").forEach((b) => b.addEventListener("click", () => { selectedMood = b.dataset.mood; $$("#moodChips button").forEach(x=>x.classList.toggle("active",x===b)); }));
$("#newPrompt").addEventListener("click", () => { $("#writePrompt").textContent = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]; });

const XP_BY_TYPE = {"Easy":40,"Long run":80,"Speed":60,"Tempo":60,"Threshold":70,"Rest":25,"Race":100};
let selectedHearts = 3;
function paintHearts(){ $$("#heartPicker button").forEach(b=>b.classList.toggle("on", Number(b.dataset.hearts)<=selectedHearts));
  $("#heartsLabel").textContent = "♥".repeat(selectedHearts)+"♡".repeat(5-selectedHearts); }
$$("#heartPicker button").forEach(b=>b.addEventListener("click",()=>{selectedHearts=Number(b.dataset.hearts);paintHearts();}));
paintHearts();

function todayKey(d=new Date()){ return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function migrateEntries(){
  const entries = store.get("entries", []);
  let changed=false;
  entries.forEach(e=>{
    if(!e.type){e.type="Easy";changed=true;}
    if(e.xp==null){e.xp=XP_BY_TYPE[e.type]||40;changed=true;}
    if(e.hearts==null){e.hearts=3;changed=true;}
    if(e.miles==null){e.miles=0;changed=true;}
    if(!e.dateISO){ const d=new Date(e.date); e.dateISO=isNaN(d)?todayKey():todayKey(d); changed=true; }
  });
  if(changed) store.set("entries",entries);
  return entries;
}
function totalXp(){
  const entries=migrateEntries(), letters=store.get("letters",[]), checkins=store.get("checkins",{});
  return entries.reduce((a,e)=>a+(e.xp||0),0) + letters.reduce((a,l)=>a+(l.xp||0),0) + Object.keys(checkins).length*5;
}
function levelInfo(xp){ const per=150, level=Math.floor(xp/per)+1, into=xp%per; return {level,into,per,pct:Math.round(into/per*100)}; }
function streakDays(){
  const days=new Set(migrateEntries().map(e=>e.dateISO));
  let streak=0; const d=new Date();
  if(!days.has(todayKey(d))) d.setDate(d.getDate()-1);
  while(days.has(todayKey(d))){ streak++; d.setDate(d.getDate()-1); }
  return streak;
}
const BADGES=[
 {icon:"🌱",name:"First Quest",how:"Save your first entry",test:c=>c.entries>=1},
 {icon:"✎",name:"Getting Honest",how:"3 journal entries",test:c=>c.entries>=3},
 {icon:"📓",name:"Quest Keeper",how:"7 journal entries",test:c=>c.entries>=7},
 {icon:"🔥",name:"3-Day Streak",how:"Journal 3 days in a row",test:c=>c.streak>=3},
 {icon:"⭐",name:"7-Day Streak",how:"Journal 7 days in a row",test:c=>c.streak>=7},
 {icon:"💌",name:"Future Me",how:"Seal your first letter",test:c=>c.letters>=1},
 {icon:"🏃‍♀️",name:"Long Run Legend",how:"Log a long run",test:c=>c.longRuns>=1},
 {icon:"🏁",name:"Race Day",how:"Log a race entry",test:c=>c.races>=1},
 {icon:"🌙",name:"Rest Is Training",how:"Log a rest day",test:c=>c.rests>=1},
 {icon:"⬆",name:"Level 3",how:"Reach LV 3 (300 XP)",test:c=>c.level>=3},
 {icon:"👑",name:"Level 5",how:"Reach LV 5 (600 XP)",test:c=>c.level>=5},
 {icon:"♥",name:"Feelings First",how:"Check in with Nova 5 days",test:c=>c.checkins>=5},
];
function renderBadges(){
  const entries=migrateEntries(), xp=totalXp();
  const ctx={entries:entries.length,letters:store.get("letters",[]).length,streak:streakDays(),
    longRuns:entries.filter(e=>e.type==="Long run").length,races:entries.filter(e=>e.type==="Race").length,
    rests:entries.filter(e=>e.type==="Rest").length,level:levelInfo(xp).level,
    checkins:Object.keys(store.get("checkins",{})).length};
  const html=BADGES.map(b=>{const un=b.test(ctx);
    return `<div class="badge ${un?"":"locked"}"><span class="bIcon">${un?b.icon:"🔒"}</span><span class="bName">${b.name}</span><span class="bHow">${b.how}</span></div>`;}).join("");
  ["#badgeGrid","#badgeGrid2"].forEach(sel=>{const el=$(sel); if(el) el.innerHTML=html;});
}
function renderHud(){
  const xp=totalXp(), info=levelInfo(xp), entries=migrateEntries(), streak=streakDays();
  $("#hudLevel").textContent="LV "+info.level;
  $("#xpFill").style.width=info.pct+"%";
  $("#hudXp").textContent=xp+" XP";
  $("#hudStreak").textContent="🔥 "+streak+(streak===1?" day":" days");
  $("#hudQuests").textContent="▣ "+entries.length+(entries.length===1?" quest":" quests");
  $("#qEntries").textContent=entries.length;
  const unit=store.get("unit","Miles");
  $("#qMiles").textContent=entries.reduce((a,e)=>a+(Number(e.miles)||0),0).toFixed(1).replace(/\.0$/,"");
  $("#qUnit").textContent=unit.toLowerCase();
  $("#qFeelings").textContent=entries.filter(e=>e.hearts).length + Object.keys(store.get("checkins",{})).length;
  renderBadges();
}
let questFilter="All";
function renderEntries() {
  const entries = migrateEntries();
  $("#entryCount").textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;
  const q=($("#questSearch")?.value||"").trim().toLowerCase();
  const list=entries.map((e,i)=>({...e,_i:i})).filter(e=>
    (questFilter==="All"||e.type===questFilter) &&
    (!q || `${e.text} ${e.prompt} ${e.mood||""} ${e.type}`.toLowerCase().includes(q)));
  $("#entryList").innerHTML = list.length ? list.map((e) => `<article class="entry questCard">
    <span class="xpTag">+${e.xp} XP</span>
    <strong>${escapeHtml(e.date)}</strong> · ${escapeHtml(e.type)}${e.miles?` · ${e.miles} ${store.get("unit","Miles").toLowerCase()}`:""}${e.mood ? " · " + escapeHtml(e.mood) : ""}${e.safe ? " · felt safe: " + escapeHtml(e.safe) : ""}
    <div class="heartsRow">${"♥".repeat(e.hearts||3)}${"♡".repeat(5-(e.hearts||3))}</div>
    <em>${escapeHtml(e.prompt)}</em>
${escapeHtml(e.text)}
    <br><button class="delBtn" data-del="${e._i}" type="button">Delete entry</button></article>`).join("")
    : "<div class='card'><p>No quests here yet. Tap + NEW ENTRY and tell Nova how it felt.</p></div>";
  $$("#entryList [data-del]").forEach(b=>b.addEventListener("click",()=>{
    if(!confirm("Delete this quest entry? Its XP will be removed too.")) return;
    const all=migrateEntries(); all.splice(Number(b.dataset.del),1); store.set("entries",all); renderEntries(); renderHud();
  }));
  renderHud();
}
$("#questSearch").addEventListener("input",renderEntries);
$$("#questFilters button").forEach(b=>b.addEventListener("click",()=>{
  questFilter=b.dataset.qfilter;
  $$("#questFilters button").forEach(x=>x.classList.toggle("active",x===b));
  renderEntries();
}));
$("#saveEntry").addEventListener("click", () => {
  const text = $("#entryText").value.trim();
  if (!text) { alert("Write one honest sentence first."); return; }
  const type=$("#runType").value, miles=Math.max(0,Number($("#runMiles").value)||0);
  const xp=(XP_BY_TYPE[type]||40) + (miles>=10?20:miles>=5?10:0);
  const before=levelInfo(totalXp()).level;
  const entries = migrateEntries();
  entries.unshift({date: new Date().toLocaleDateString(), dateISO:todayKey(), prompt: $("#writePrompt").textContent,
    mood: selectedMood, safe: $("#safeSelect").value, text, type, miles, hearts:selectedHearts, xp});
  store.set("entries", entries);
  $("#entryText").value = ""; $("#runMiles").value="";
  $("#novaLine").textContent = NOVA_LINES[Math.floor(Math.random() * NOVA_LINES.length)];
  const after=levelInfo(totalXp()).level;
  $("#xpToast").textContent = `+${xp} XP! Quest saved, bestie.` + (after>before?` LEVEL UP — LV ${after}! 🎉`:"");
  renderEntries();
});
$("#voiceBtn").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { $("#voiceNote").textContent = "Voice is not supported in this browser. On iPhone, try keyboard dictation in the text box."; return; }
  const rec = new Recognition();
  rec.lang = "en-US";
  rec.onresult = (event) => { $("#entryText").value += ( $("#entryText").value ? " " : "") + event.results[0][0].transcript; };
  rec.onerror = () => { $("#voiceNote").textContent = "Voice did not start. Typing always works."; };
  rec.start();
});
$("#exportBtn").addEventListener("click", () => {
  const entries = store.get("entries", []);
  const md = "# Pixel Miles Journal\n\n" + entries.map((e) => `## ${e.date} — ${e.type||"Easy"} (+${e.xp||40} XP)\n${e.prompt}\n\n${e.text}\n`).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([md], {type: "text/markdown"}));
  a.download = "pixel-miles-journal.md";
  a.click();
  URL.revokeObjectURL(a.href);
});
renderEntries();

$$("[data-letter-date]").forEach((b) => b.addEventListener("click", () => { $("#letterDate").value = b.dataset.letterDate; }));
function renderLetters() {
  const letters = store.get("letters", []);
  $("#letterCount").textContent = `${letters.length} ${letters.length === 1 ? "letter" : "letters"}`;
  const today = new Date(); today.setHours(0,0,0,0);
  $("#letterList").innerHTML = letters.length ? letters.map((l) => {
    const unlock = new Date(l.date + "T00:00:00");
    const open = today >= unlock;
    const days = Math.ceil((unlock - today) / 86400000);
    return `<div class="letter"><strong>${open ? "Unlocked" : "Sealed until " + escapeHtml(l.date) + ` (${days} days)`}</strong>\n${open ? escapeHtml(l.text) : "Nova is keeping this safe for Future You. ✦"}</div>`;
  }).join("") : "<p class='muted'>No letters yet. Race morning you will thank you.</p>";
}
$("#saveLetter").addEventListener("click", () => {
  const date = $("#letterDate").value, text = $("#letterText").value.trim();
  if (!date || !text) { alert("Pick an unlock date and write your letter."); return; }
  const letters = store.get("letters", []);
  letters.unshift({date, text, xp:30});
  store.set("letters", letters);
  $("#letterText").value = "";
  $("#letterToast").textContent = "+30 XP! Nova is keeping it safe for Future You. ✦";
  renderLetters(); renderHud();
});
renderLetters();
renderHud();

/* Original lo-fi R&B loop, WebAudio only — no samples. Rhodes-ish chords,
   swung soft drums, warm bass, vinyl crackle. 3 tracks, auto-start attempt,
   first-tap fallback (browser autoplay policy), preference remembered. */
const TRACKS=[
 {name:"Cozy Journal", bpm:72, chords:[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,349.2]], bass:[130.8,110,87.3,98]},
 {name:"Rainy Window R&B", bpm:68, chords:[[293.7,349.2,440,523.3],[246.9,293.7,370,440],[220,261.6,329.6,392],[196,293.7,349.2,440]], bass:[146.8,123.5,110,98]},
 {name:"Midnight Miles", bpm:76, chords:[[233.1,293.7,349.2,466.2],[207.7,261.6,311.1,415.3],[185,233.1,293.7,370],[196,246.9,293.7,392]], bass:[116.5,103.8,92.5,98]},
];
let audioCtx=null, musicOn=false, musicTimer=null, step=0, trackIdx=store.get("track",0)%TRACKS.length, crackleSrc=null;
/* Music is ON by default. Only an explicit toggle-off stores "off";
   a missing preference means on. musicWanted = Kay's intent,
   musicOn = actually audible right now, musicPending = autoplay was
   blocked and we are waiting for the first tap. The label follows
   intent, so it never reads OFF just because the browser blocked
   autoplay on load. */
let musicWanted=store.get("musicPref","on")!=="off";
let musicPending=musicWanted;
const musicBtn=$("#musicBtn");
function musicLabel(){
  musicBtn.textContent = musicOn ? `♪ ${TRACKS[trackIdx].name} ON`
    : musicWanted ? "♪ lo-fi ON…"
    : "♪ lo-fi OFF";
  musicBtn.classList.toggle("is-on",musicOn);
  musicBtn.classList.toggle("is-pending",!musicOn&&musicWanted);
  musicBtn.classList.toggle("is-off",!musicWanted);
  musicBtn.setAttribute("aria-pressed",musicWanted?"true":"false");
  musicBtn.title = musicOn ? "Lo-fi R&B on · tap to turn off · double-tap for next track"
    : musicWanted ? "Lo-fi R&B on — tap anywhere to start the beat · tap here to start now"
    : "Lo-fi R&B off · tap to turn on";
}
function noiseBuffer(){ const len=audioCtx.sampleRate*2, buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=Math.random()*2-1; return buf; }
function playChord(freqs,when,dur){ freqs.forEach(f=>{ const o=audioCtx.createOscillator(),o2=audioCtx.createOscillator(),g=audioCtx.createGain(),fl=audioCtx.createBiquadFilter();
  o.type="sine";o.frequency.value=f; o2.type="triangle";o2.frequency.value=f*2;
  fl.type="lowpass";fl.frequency.value=1400;
  g.gain.setValueAtTime(0.0001,when); g.gain.exponentialRampToValueAtTime(0.035,when+0.08);
  g.gain.exponentialRampToValueAtTime(0.0001,when+dur);
  const g2=audioCtx.createGain(); g2.gain.value=0.25;
  o.connect(fl); o2.connect(g2).connect(fl); fl.connect(g).connect(audioCtx.destination);
  o.start(when);o2.start(when);o.stop(when+dur);o2.stop(when+dur); }); }
function playBass(f,when,dur){ const o=audioCtx.createOscillator(),g=audioCtx.createGain(),fl=audioCtx.createBiquadFilter();
  o.type="sine";o.frequency.value=f; fl.type="lowpass";fl.frequency.value=320;
  g.gain.setValueAtTime(0.0001,when); g.gain.exponentialRampToValueAtTime(0.09,when+0.05);
  g.gain.exponentialRampToValueAtTime(0.0001,when+dur);
  o.connect(fl).connect(g).connect(audioCtx.destination); o.start(when);o.stop(when+dur); }
function kick(when){ const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type="sine"; o.frequency.setValueAtTime(130,when); o.frequency.exponentialRampToValueAtTime(45,when+0.12);
  g.gain.setValueAtTime(0.22,when); g.gain.exponentialRampToValueAtTime(0.0001,when+0.16);
  o.connect(g).connect(audioCtx.destination); o.start(when);o.stop(when+0.18); }
function snare(when){ const src=audioCtx.createBufferSource(); src.buffer=noiseBuffer();
  const fl=audioCtx.createBiquadFilter(); fl.type="bandpass"; fl.frequency.value=1800;
  const g=audioCtx.createGain(); g.gain.setValueAtTime(0.07,when); g.gain.exponentialRampToValueAtTime(0.0001,when+0.13);
  src.connect(fl).connect(g).connect(audioCtx.destination); src.start(when); src.stop(when+0.15); }
function hat(when,open){ const src=audioCtx.createBufferSource(); src.buffer=noiseBuffer();
  const fl=audioCtx.createBiquadFilter(); fl.type="highpass"; fl.frequency.value=7000;
  const g=audioCtx.createGain(); const d=open?0.14:0.04;
  g.gain.setValueAtTime(0.025,when); g.gain.exponentialRampToValueAtTime(0.0001,when+d);
  src.connect(fl).connect(g).connect(audioCtx.destination); src.start(when); src.stop(when+d+0.02); }
function startCrackle(){ if(crackleSrc) return; const src=audioCtx.createBufferSource(); src.buffer=noiseBuffer(); src.loop=true;
  const fl=audioCtx.createBiquadFilter(); fl.type="lowpass"; fl.frequency.value=3800;
  const g=audioCtx.createGain(); g.gain.value=0.004;
  src.connect(fl).connect(g).connect(audioCtx.destination); src.start(); crackleSrc=src; }
function scheduleBar(){
  if(!musicOn||!audioCtx) return;
  const t=TRACKS[trackIdx], beat=60/t.bpm, bar=beat*4, swing=beat*0.14, now=audioCtx.currentTime+0.06;
  const chord=t.chords[step%t.chords.length], bass=t.bass[step%t.bass.length]; step++;
  playChord(chord,now,bar*0.98);
  playBass(bass,now,beat*1.8); playBass(bass,now+beat*2+swing,beat*1.6);
  kick(now); kick(now+beat*2+swing); kick(now+beat*3.5);
  snare(now+beat+swing); snare(now+beat*3+swing);
  for(let i=0;i<8;i++) hat(now+beat*i/2+(i%2?swing:0), i===7);
  musicTimer=setTimeout(scheduleBar, bar*1000-40);
}
async function startMusic(){
  if(!musicWanted) return false;
  musicPending=true; musicLabel();
  try{
    audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
    await audioCtx.resume();
    if(audioCtx.state!=="running"){ musicPending=true; musicLabel(); return false; }
    if(musicOn){ musicPending=false; musicLabel(); return true; }
    musicOn=true; musicPending=false; startCrackle(); scheduleBar(); musicLabel(); return true;
  }catch{ musicPending=musicWanted; musicLabel(); return false; }
}
function stopMusic(){ musicOn=false; clearTimeout(musicTimer); musicTimer=null;
  if(crackleSrc){ try{crackleSrc.stop();}catch{} crackleSrc=null; } musicLabel(); }
musicBtn.addEventListener("click",async(e)=>{
  e.stopPropagation();
  if(musicOn){
    /* Explicit toggle-off: remember it, stay off on future loads. */
    musicWanted=false; musicPending=false; store.set("musicPref","off"); stopMusic();
  }else{
    /* Wanted but not audible yet (autoplay blocked) or currently off:
       this tap is the gesture, so start now instead of toggling off. */
    if(e.shiftKey||e.altKey){ trackIdx=(trackIdx+1)%TRACKS.length; store.set("track",trackIdx); }
    musicWanted=true; store.set("musicPref","on"); await startMusic(); musicLabel();
  }
});
musicBtn.addEventListener("dblclick",async()=>{ trackIdx=(trackIdx+1)%TRACKS.length; store.set("track",trackIdx);
  if(musicOn){ stopMusic(); await startMusic(); }
  else if(musicWanted){ await startMusic(); }
  musicLabel(); });
musicLabel();
/* Autoplay: on by default unless Kay explicitly turned it off. Browsers
   may block sound until first tap — label stays "♪ lo-fi ON…" and the
   first tap/key anywhere (except the toggle itself, whose click starts
   it) kickstarts the beat. */
if(musicWanted){
  const kickstart=(e)=>{
    if(e.target===musicBtn) return;
    startMusic().then(ok=>{ if(ok){
      document.removeEventListener("pointerdown",kickstart);
      document.removeEventListener("keydown",kickstart);
    }});
  };
  document.addEventListener("pointerdown",kickstart);
  document.addEventListener("keydown",kickstart);
  startMusic().then(ok=>{ if(ok){
    document.removeEventListener("pointerdown",kickstart);
    document.removeEventListener("keydown",kickstart);
  }});
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* ===== Pixel runner character creator + profile + Nova check-in ===== */
const DEFAULT_CHAR={skin:"#f2c49b",hair:"#2b2118",hairstyle:"long",shirt:"#f27d9d",shorts:"#123524",shoes:"#ffffff",scene:"meadow"};
let character={...DEFAULT_CHAR,...store.get("character",{})};
function runnerSvg(c){
  const px=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const style=c.hairstyle||"long";
  const hairTop = style==="cap" ? px(5,1,6,2,c.shirt)+px(10,2,4,1,c.shirt)+px(4,2,1,2,c.hair)
    : style==="bun" ? px(7,0,3,2,c.hair)+px(5,1,6,2,c.hair)+px(4,2,1,3,c.hair)+px(11,1,3,2,c.shirt)
    : style==="short" ? px(5,1,6,2,c.hair)+px(4,2,1,2,c.hair)+px(11,1,3,2,c.shirt)
    : px(5,1,6,2,c.hair)+px(4,2,2,5,c.hair)+px(10,2,2,3,c.hair)+px(11,1,3,2,c.shirt);
  return `<svg viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true">
  ${hairTop}
  ${px(5,3,6,4,c.skin)}${px(7,5,1,1,"#17301f")}${px(9,5,1,1,"#17301f")}${px(7,6,2,1,"#d96c8a")}
  ${px(4,7,8,4,c.shirt)}${px(2,8,2,4,c.skin)}${px(12,7,2,3,c.skin)}${px(13,10,2,2,c.skin)}
  ${px(5,11,6,3,c.shorts)}
  ${px(5,14,2,3,c.skin)}${px(3,17,4,2,c.shoes)}${px(9,14,2,2,c.skin)}${px(11,15,3,2,c.skin)}${px(13,17,3,2,c.shoes)}
  </svg>`;
}
function renderCharacter(){
  $("#heroRunner").innerHTML=runnerSvg(character);
  $("#previewRunner").innerHTML=runnerSvg(character);
  $("#novaAvatar").innerHTML=runnerSvg({...character,hair:"#2b2118",shirt:"#123524",shorts:"#f27d9d",shoes:"#ffd66e"});
  ["#heroScene","#runnerPreview"].forEach(sel=>{const el=$(sel);
    el.className=el.className.replace(/scene-\w+/,"scene-"+character.scene);});
  $$("#sceneChips button").forEach(b=>b.classList.toggle("active",b.dataset.scene===character.scene));
  $$("#creator .swatch").forEach(b=>b.classList.toggle("active",character[b.dataset.part]===b.dataset.color));
  $$("#creator [data-hairstyle]").forEach(b=>b.classList.toggle("active",character.hairstyle===b.dataset.hairstyle));
}
const CREATOR=[
 ["skin","Skin",["#ffe0bd","#f2c49b","#d99a63","#a96a3f","#6f4423"]],
 ["hair","Hair",["#2b2118","#5a3a22","#a9713d","#e8c476","#d96c8a","#7a4a9e"]],
 ["shirt","Shirt / headband",["#f27d9d","#d96c8a","#bfe8c9","#8fd6a4","#a8dcff","#ffd66e","#ffffff"]],
 ["shorts","Shorts",["#123524","#17301f","#f27d9d","#5b7a9e","#2b2118"]],
 ["shoes","Shoes",["#ffffff","#f4a7bd","#ffd66e","#a8dcff","#bfe8c9"]],
];
$("#creator").innerHTML=`<div class="creatorGroup"><h3>Hairstyle</h3><div class="chips">${[["short","Short"],["long","Long"],["bun","Bun"],["cap","Cap"]].map(([v,l])=>`<button type="button" data-hairstyle="${v}">${l}</button>`).join("")}</div></div>`+CREATOR.map(([part,label,colors])=>`
 <div class="creatorGroup"><h3>${label}</h3><div class="swatches">
 ${colors.map(col=>`<button type="button" class="swatch" data-part="${part}" data-color="${col}" style="background:${col}" aria-label="${label} ${col}"></button>`).join("")}
 </div></div>`).join("");
$$("#creator [data-hairstyle]").forEach(b=>b.addEventListener("click",()=>{character.hairstyle=b.dataset.hairstyle;store.set("character",character);renderCharacter();}));
$$("#creator .swatch").forEach(b=>b.addEventListener("click",()=>{
  character[b.dataset.part]=b.dataset.color; store.set("character",character); renderCharacter();
}));
$$("#sceneChips button").forEach(b=>b.addEventListener("click",()=>{
  character.scene=b.dataset.scene; store.set("character",character); renderCharacter();
}));
renderCharacter();

/* profile */
$("#goalRace").value=store.get("goalRace","");
$("#raceDate").value=store.get("raceDate","");
function paintUnit(){ const u=store.get("unit","Miles");
  $$("#unitChips button").forEach(b=>b.classList.toggle("active",b.dataset.unit===u));
  $("#milesLabel").textContent=u; renderHud(); }
$$("#unitChips button").forEach(b=>b.addEventListener("click",()=>{store.set("unit",b.dataset.unit);paintUnit();}));
function paintCountdown(){
  const d=$("#raceDate").value, race=$("#goalRace").value.trim();
  if(!d){ $("#countdown").textContent=""; return; }
  const days=Math.ceil((new Date(d+"T00:00:00")-new Date(todayKey()+"T00:00:00"))/86400000);
  $("#countdown").textContent=days>0?`${days} days to ${race||"race day"} — patient early, courage late.`
    :days===0?`Today is ${race||"race day"}! Breathe, fuel, begin.`:"That date has passed — pick your next start line.";
}
$("#saveProfile").addEventListener("click",()=>{
  store.set("name",nameInput.value.trim()); store.set("goalRace",$("#goalRace").value.trim());
  store.set("raceDate",$("#raceDate").value); renderName(); paintCountdown();
  $("#profileToast").textContent="Profile saved. Nova will greet you by name. ♥";
});
paintUnit(); paintCountdown();

/* Nova another note + feeling check-in */
$("#novaAnother").addEventListener("click",()=>{
  $("#novaLine").textContent=NOVA_LINES[Math.floor(Math.random()*NOVA_LINES.length)];
});
function paintFeeling(){
  const today=store.get("checkins",{})[todayKey()];
  $$("#feelingChips button").forEach(b=>b.classList.toggle("active",b.dataset.feeling===today));
  if(today) $("#feelingNote").textContent=`Nova heard you: feeling ${today} today. +5 XP banked.`;
}
$$("#feelingChips button").forEach(b=>b.addEventListener("click",()=>{
  const checkins=store.get("checkins",{}), first=!checkins[todayKey()];
  checkins[todayKey()]=b.dataset.feeling; store.set("checkins",checkins);
  $("#novaLine").textContent = b.dataset.feeling==="Awful"||b.dataset.feeling==="Rough"
    ? "Rough days count too. You showed up, and I'm proud of you."
    : "Love that for you. Keep showing up — I believe in you.";
  paintFeeling(); renderHud();
  if(first) $("#feelingNote").textContent=`Nova heard you: feeling ${b.dataset.feeling} today. +5 XP!`;
}));
paintFeeling(); renderHud();
