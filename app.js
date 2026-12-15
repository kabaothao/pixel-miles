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
  {name:"Gateway State Trail", city:"St. Paul to Stillwater", area:"Twin Cities", tags:["winter","parking","long run"], note:"Kay's weekend group-training route from Phalen Lake toward Stillwater. Bathroom, water, plowing and lighting: check before you go."},
  {name:"Lake Phalen", city:"St. Paul", area:"Twin Cities", tags:["winter","parking","loop"], note:"Lighting varies. Bathroom, water and winter conditions: check before you go."},
  {name:"Lake Nokomis", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","loop","short run"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Bde Maka Ska", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","loop"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Lake Harriet", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","loop"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Minnehaha Falls / Minnehaha Creek", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking"], note:"Ice and footing can change fast near falls/creek. Bathroom, water and lighting: check before you go."},
  {name:"West River Parkway", city:"Minneapolis", area:"Twin Cities", tags:["winter","parking","river"], note:"Bathroom, water, plowing and lighting: check before you go."},
  {name:"Midtown Greenway", city:"Minneapolis", area:"Twin Cities", tags:["winter","lit","parking"], note:"Verified lit in Kay's earlier research. Bathroom, water and winter conditions: check before you go."},
  {name:"Black Dog / Minnesota River area", city:"Burnsville", area:"South Metro", tags:["winter","parking"], note:"South-metro option near Kay's weekday base. Bathroom, water, plowing and lighting: check before you go."},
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
  $("#novaGreeting").innerHTML = name ? `<strong>Hi ${escapeHtml(name)}, I'm Nova.</strong> I'm so happy you're here.` : "<strong>Hi, I'm Nova.</strong> I'm so happy you're here.";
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
$$("#moodChips button").forEach((b) => b.addEventListener("click", () => { selectedMood = b.dataset.mood; }));
$("#newPrompt").addEventListener("click", () => { $("#writePrompt").textContent = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]; });

function renderEntries() {
  const entries = store.get("entries", []);
  $("#entryCount").textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;
  $("#entryList").innerHTML = entries.length ? entries.map((e) => `<div class="entry"><strong>${escapeHtml(e.date)}</strong>${e.mood ? " · " + escapeHtml(e.mood) : ""}${e.safe ? " · felt safe: " + escapeHtml(e.safe) : ""}\n<em>${escapeHtml(e.prompt)}</em>\n${escapeHtml(e.text)}</div>`).join("") : "<p class='muted'>No entries yet. One honest sentence is enough.</p>";
}
$("#saveEntry").addEventListener("click", () => {
  const text = $("#entryText").value.trim();
  if (!text) { alert("Write one honest sentence first."); return; }
  const entries = store.get("entries", []);
  entries.unshift({date: new Date().toLocaleDateString(), prompt: $("#writePrompt").textContent, mood: selectedMood, safe: $("#safeSelect").value, text});
  store.set("entries", entries);
  $("#entryText").value = "";
  $("#novaLine").textContent = NOVA_LINES[Math.floor(Math.random() * NOVA_LINES.length)];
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
  const md = "# Pixel Miles Journal\n\n" + entries.map((e) => `## ${e.date}\n${e.prompt}\n\n${e.text}\n`).join("\n");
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
  letters.unshift({date, text});
  store.set("letters", letters);
  $("#letterText").value = "";
  renderLetters();
});
renderLetters();

/* Gentle original lo-fi-ish chord loop with WebAudio. No samples, no copyrighted music. */
let audioCtx = null, musicTimer = null, chordStep = 0;
$("#musicBtn").addEventListener("click", () => {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; $("#musicBtn").textContent = "♪ lo-fi"; return; }
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  const chords = [[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
  const play = () => {
    const now = audioCtx.currentTime;
    chords[chordStep++ % chords.length].forEach((freq) => {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = "sine"; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 4);
    });
  };
  play(); musicTimer = setInterval(play, 4000);
  $("#musicBtn").textContent = "■ lo-fi";
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
