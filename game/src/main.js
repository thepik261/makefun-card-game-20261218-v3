// Lantern Court Odyssey — 72 cards, 9 rivals, 24 relics, 5 modes.
// The rival's hand is face up and its intent is telegraphed: read it, counter it.
import { CARDS, CARD_BY_ID, GUILDS, draftChoices, deckFor } from "./cards.js";
import { RIVALS, RELICS, PUZZLES } from "./world.js";
import { newDuel, playCard, attack, legalTargets, heroPower, startTurn, intent, summon, costOf, mulberry } from "./engine.js";
import { rivalTurn } from "./ai.js";
import { cardHtml, heroHtml, boardHtml, campaignHtml, modesHtml, guildsHtml, relicRow, relicChoices, esc } from "./render.js";
import { sfx, toggleMute } from "./audio.js";
const app = document.getElementById("app");
const q = new URLSearchParams(location.search);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
let screen = "title", guild = store.get("lco-guild", "ember"), mode = "campaign";
let progress = store.get("lco-progress", 0), trophies = store.get("lco-trophies", 0);
let relics = [], s = null, selHand = null, selCreature = null, draft = null, streak = 0;
let seed = Number(q.get("seed") || (Date.now() % 100000));
function startDuel(rivalIdx, opts = {}) {
  const rival = { ...RIVALS[rivalIdx] };
  if (mode === "endless") { rival.hp += streak * 3; rival.skill = Math.min(0.97, rival.skill + streak * 0.04);
    rival.name += " · Wave " + (streak + 1); }
  s = newDuel({ playerGuild: guild, rival, seed: seed++, relics, mode, drafted: opts.drafted });
  if (mode === "puzzle") setupPuzzle(rivalIdx % 3);
  selHand = selCreature = null; screen = "battle"; render();
}
function setupPuzzle(n) {
  s.foe.hp = [7, 2, 5][n]; s.you.lanterns = s.you.maxLanterns = 6;
  s.you.hand = ["ember-9", "ember-spell-0", "void-8"];
  const pierce = { ...CARD_BY_ID["ember-12"], kw: ["Pierce", "Swift"] };
  summon(s, "you", pierce, 0); summon(s, "foe", CARD_BY_ID["tide-4"], 0);
  s.log.push(PUZZLES[n].name + " — " + PUZZLES[n].hint);
}
function endTurn() {
  if (!s || s.over) return;
  selHand = selCreature = null;
  startTurn(s, "foe"); render();
  setTimeout(() => { rivalTurn(s); sfx("attack");
    if (!s.over) { s.turn++; startTurn(s, "you"); }
    render(); if (s.over) finish(); }, 650);
}
function finish() {
  sfx(s.over === "win" ? "win" : "lose");
  if (s.over === "win") { trophies++; store.set("lco-trophies", trophies);
    if (mode === "campaign" && progress < 9) { progress++; store.set("lco-progress", progress); }
    if (mode === "endless") streak++;
  }
  screen = "end"; render();
}
function titleHtml() {
  const fan = [CARDS[14], CARDS[32], CARDS[50], CARDS[68], CARDS[8]];
  return `<header><h1>🏮 Lantern Court Odyssey</h1>
    <p class="tag">72 cards · 9 rivals · 24 relics · 5 modes · 3 lanes — the rival's hand is
    <b>face up</b> and its intent is announced. Read it. Counter it. 🏆 ${trophies}</p></header>
    <div class="fan">${fan.map((c) => cardHtml(c)).join("")}</div>
    <h2>Choose your guild</h2>${guildsHtml(guild)}
    <h2>Choose a mode</h2>${modesHtml(mode)}
    <h2>Campaign map — ${progress}/9 rivals defeated</h2>${campaignHtml(progress)}
    ${relicRow(relics)}
    <div class="row"><button class="big" data-act="start">▶ Start ${mode}</button>
    <button data-act="collection">🗂 Collection (72)</button>
    <button data-act="mute">🔊 Sound</button>
    <button data-act="reset">↺ Reset campaign</button></div>
    <p class="help">Mouse: click a card, then a slot or target. Keys 1–8 select, E ends turn,
    P hero power, M mute. Counter ring: Ember ▲ burns Grove ◆, Grove roots Tide ●, Tide douses Ember.</p>`;
}
function battleHtml() {
  const foeHand = s.foe.hand.map((id) => cardHtml(CARD_BY_ID[id], { cls: "mini foe-card" })).join("");
  const hand = s.you.hand.map((id, i) => {
    const c = CARD_BY_ID[id], cost = costOf(s, "you", c);
    return cardHtml(c, { i, act: "hand", cost,
      cls: "mini " + (cost <= s.you.lanterns ? "afford" : "dim") + (selHand === i ? " sel" : "") });
  }).join("");
  return `<div class="topbar"><b>🏮 Lantern Court — ${esc(s.rival.name)}</b>
    <span>Turn ${s.turn} · ${mode} · 🏆 ${trophies}</span>
    <button data-act="quit">✕ Quit</button></div>
    ${heroHtml(s, "foe", s.rival.name + " — " + s.rival.title)}
    <div class="intent">${esc(intent(s))} <span class="faceup">Rival hand (face up):</span></div>
    <div class="foehand">${foeHand || "<i>empty hand</i>"}</div>
    ${boardHtml(s, "foe", null)}
    <div class="midline">— three lanes · Guard holds its lane · counter-guild deals +1 —</div>
    ${boardHtml(s, "you", selCreature)}
    ${heroHtml(s, "you", "You — " + GUILDS[guild].name)}
    ${relicRow(relics)}
    <div class="hand">${hand}</div>
    <div class="row"><button class="big" data-act="end">End Turn (E) ⏭</button>
    <button data-act="power">✦ Hero Power (2🏮) — ${esc(GUILDS[guild].power)}</button></div>
    <div class="log">${s.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join("")}</div>`;
}
function draftHtml() {
  return `<header><h1>🃏 Draft Arena</h1><p class="tag">Pick ${draft.picked.length + 1} of 12 —
    your drafted cards lead your deck. Relics owned: ${relics.length}/24</p></header>
    <div class="choices cards">${draft.choices.map((c, i) =>
      cardHtml(c, { act: "draft", i, cls: "afford" })).join("")}</div>
    <h2>Your picks so far</h2><div class="picks">${draft.picked.map((id) =>
      `<span>${esc(CARD_BY_ID[id].name)}</span>`).join(" · ") || "none yet"}</div>`;
}
function endHtml() {
  const win = s.over === "win";
  const rng = mulberry(seed + 77);
  const offers = RELICS.filter((r) => !relics.includes(r))
    .sort(() => rng() - 0.5).slice(0, 3);
  return `<div class="end ${win ? "win" : "lose"}"><h1>${win ? "🏆 VICTORY!" : "🌑 DEFEAT"}</h1>
    <p>${win ? "The court lights its lanterns for you." : esc(s.rival.name) + " keeps the lanterns tonight."}</p>
    <div class="stats-row"><span>Turns ${s.turn}</span><span>Cards played ${s.stats.played}</span>
    <span>Creatures felled ${s.stats.kills}</span><span>Hero damage ${s.stats.damage}</span>
    <span>Life left ${Math.max(0, s.you.hp)}♥</span><span>Trophies 🏆 ${trophies}</span></div>
    ${win && mode === "campaign" && progress < 9 ? `<h2>Draft a relic</h2>${relicChoices(offers)}` : ""}
    <div class="row"><button class="big" data-act="again">${win && mode === "campaign" ? "Next rival ➜" : "↺ Duel again"}</button>
    <button data-act="title">🏮 Title screen</button></div></div>`;
}
function collectionHtml() {
  return `<header><h1>🗂 The 72-Card Collection</h1>
    <p class="tag">Four guilds of eighteen: 15 creatures + 3 spells each.</p></header>
    ${Object.keys(GUILDS).map((g) => `<h2 style="color:${GUILDS[g].color}">${GUILDS[g].name} — ${esc(GUILDS[g].motto)}</h2>
      <div class="collection">${CARDS.filter((c) => c.guild === g)
        .map((c) => cardHtml(c, { cls: "mini" })).join("")}</div>`).join("")}
    <div class="row"><button class="big" data-act="title">🏮 Back</button></div>`;
}
function render() {
  app.innerHTML = screen === "title" ? titleHtml() : screen === "battle" ? battleHtml()
    : screen === "draft" ? draftHtml() : screen === "end" ? endHtml() : collectionHtml();
  spawnEmbers();
}
function spawnEmbers() {
  const layer = document.getElementById("embers"); if (!layer || layer.childElementCount) return;
  for (let i = 0; i < 26; i++) { const e = document.createElement("span");
    e.textContent = "✦"; e.style.left = (i * 37 % 100) + "%";
    e.style.animationDelay = (i % 7) + "s"; e.style.fontSize = 8 + (i % 4) * 4 + "px";
    layer.appendChild(e); }
}
app.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act, i = el.dataset.i;
  if (act === "guild") { guild = i; store.set("lco-guild", guild); render(); }
  if (act === "mode") { mode = i; render(); }
  if (act === "rival") { mode = "quick"; startDuel(Number(i)); }
  if (act === "start") {
    if (mode === "draft") { draft = { picked: [], choices: draftChoices(mulberry(seed)) };
      screen = "draft"; render(); }
    else startDuel(mode === "campaign" ? Math.min(progress, 8) : mode === "puzzle" ? progress % 3 : 3);
  }
  if (act === "draft") { draft.picked.push(draft.choices[Number(i)].id);
    if (draft.picked.length >= 12) startDuel(4, { drafted: draft.picked });
    else { draft.choices = draftChoices(mulberry(seed + draft.picked.length * 13)); render(); } }
  if (act === "collection") { screen = "collection"; render(); }
  if (act === "title") { screen = "title"; render(); }
  if (act === "quit") { screen = "title"; render(); }
  if (act === "reset") { progress = 0; relics = []; streak = 0; store.set("lco-progress", 0); render(); }
  if (act === "mute") toggleMute();
  if (act === "relic") { const r = RELICS.find((x) => x.id === i);
    if (r && !relics.includes(r)) relics.push(r); sfx("heal"); render(); }
  if (act === "again") startDuel(mode === "campaign" ? Math.min(progress, 8) : 3);
  if (!s || screen !== "battle") return;
  if (act === "end") endTurn();
  if (act === "power") { if (!heroPower(s, "you")) sfx("heal"); render(); if (s.over) finish(); }
  if (act === "hand") { const c = CARD_BY_ID[s.you.hand[Number(i)]];
    if (c.kind === "spell") { if (!playCard(s, "you", Number(i), null)) sfx("play"); }
    else selHand = selHand === Number(i) ? null : Number(i);
    render(); if (s.over) finish(); }
  if (act === "slot" && selHand != null) {
    if (!playCard(s, "you", selHand, Number(i))) sfx("play");
    selHand = null; render(); if (s.over) finish(); }
  if (act === "creature") {
    const m = [...s.you.board, ...s.foe.board].find((x) => x && x.uid === Number(i));
    if (!m) return;
    if (m.side === "you" && m.ready) selCreature = m.uid;
    else if (m.side === "foe" && selCreature) {
      const atk = s.you.board.find((x) => x && x.uid === selCreature);
      if (atk && legalTargets(s, atk).creatures.includes(m)) {
        attack(s, atk, m); sfx("attack"); selCreature = null; }
    }
    render(); if (s.over) finish(); }
  if (act === "hero" && i === "foe" && selCreature) {
    const atk = s.you.board.find((x) => x && x.uid === selCreature);
    if (atk && legalTargets(s, atk).hero) { attack(s, atk, "hero"); sfx("attack"); selCreature = null; }
    render(); if (s.over) finish(); }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "m" || e.key === "M") toggleMute();
  if (screen !== "battle" || !s) return;
  if (e.key === "e" || e.key === "Enter") endTurn();
  if (e.key === "p" || e.key === "P") { heroPower(s, "you"); render(); if (s.over) finish(); }
  const n = Number(e.key);
  if (n >= 1 && n <= s.you.hand.length) {
    const c = CARD_BY_ID[s.you.hand[n - 1]];
    if (c.kind === "spell") playCard(s, "you", n - 1, null); else selHand = n - 1;
    render(); if (s.over) finish(); }
});
// Screenshot states: real renders of this game, staged for the dossier.
const shot = q.get("shot");
if (shot === "battle" || shot === "end") {
  mode = "campaign"; progress = 4; relics = RELICS.slice(0, 5);
  startDuel(4);
  s.turn = 7; s.you.hp = 24; s.foe.hp = 19; s.you.lanterns = s.you.maxLanterns = 7;
  s.you.hand = ["ember-10", "tide-spell-0", "void-11", "grove-8", "ember-13"];
  s.foe.hand = ["ember-12", "ember-spell-2", "grove-9"];
  summon(s, "you", CARD_BY_ID["ember-9"], 0); summon(s, "you", CARD_BY_ID["tide-11"], 2);
  summon(s, "you", CARD_BY_ID["void-8"], 3); summon(s, "you", CARD_BY_ID["grove-12"], 5);
  summon(s, "foe", CARD_BY_ID["ember-11"], 1); summon(s, "foe", CARD_BY_ID["tide-9"], 4);
  summon(s, "foe", CARD_BY_ID["void-12"], 5);
  s.you.board.forEach((m) => { if (m) m.ready = true; });
  s.log.push("Wildfire Fox trades into Furnace Saint for 6", "Intent read: Meteor Call is coming — spread out!");
  if (shot === "end") { s.foe.hp = 0; s.over = "win"; trophies = 5; screen = "end";
    s.stats = { played: 14, kills: 9, damage: 32 }; }
  render();
} else if (shot === "draft") {
  mode = "draft"; relics = RELICS.slice(0, 3);
  draft = { picked: CARDS.slice(0, 7).map((c) => c.id),
    choices: [CARDS[14], CARDS[50], CARDS[68]] };
  screen = "draft"; render();
} else if (shot === "title") { progress = 4; relics = RELICS.slice(0, 4); render(); }
else render();
