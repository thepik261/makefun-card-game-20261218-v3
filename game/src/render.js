// DOM rendering: cards, boards, heroes, campaign map, draft and relic rows.
import { GUILDS, KEYWORDS } from "./cards.js";
import { RIVALS, RELICS, MODES } from "./world.js";
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function cardHtml(card, opts = {}) {
  const g = GUILDS[card.guild];
  const art = { ember: "🔥", tide: "🌊", grove: "🌳", void: "🌌" }[card.guild];
  const kw = card.kw.map((k) => `<span class="kw" title="${esc(KEYWORDS[k])}">${k}</span>`).join("");
  return `<div class="card ${opts.cls || ""} ${card.rarity}" data-act="${opts.act || ""}"
    data-i="${opts.i ?? ""}" style="--gc:${g.color};--gd:${g.dark}"
    title="${esc(card.name)} — ${esc(card.fx)}">
    <div class="cost">${opts.cost ?? card.cost}🏮</div>
    <div class="cname">${esc(card.name)}</div>
    <div class="art">${art}<span class="shape">${g.shape}</span></div>
    <div class="ctype">${g.name} · ${card.kind} · ${card.rarity}</div>
    <div class="cfx">${esc(card.fx)}</div><div class="kws">${kw}</div>
    ${card.kind === "creature" ? `<div class="stats"><b class="atk">${opts.atk ?? card.atk}⚔</b>
      <b class="hp">${opts.hp ?? card.hp}♥</b></div>` : `<div class="stats spell">✦ SPELL</div>`}
  </div>`;
}
export function heroHtml(s, side, label) {
  const p = s[side], g = GUILDS[p.guild];
  return `<div class="hero ${side}" data-act="hero" data-i="${side}" style="--gc:${g.color}">
    <div class="hface">${side === "foe" ? "👑" : "🏮"}</div>
    <div><b>${esc(label)}</b><div class="hsub">${g.name} · ${esc(g.motto)}</div></div>
    <div class="hlife">${p.hp}♥</div>
    <div class="hlant">${"🏮".repeat(Math.min(10, p.lanterns))}<span>${p.lanterns}/${p.maxLanterns}</span></div>
    <div class="hdeck">🂠 ${p.deck.length} · ✋ ${p.hand.length}</div>
  </div>`;
}
export function boardHtml(s, side, selected) {
  const lanes = ["◀ West Lane", "◆ Centre Lane", "East Lane ▶"];
  let h = `<div class="lanes">${lanes.map((l) => `<span>${l}</span>`).join("")}</div><div class="board ${side}">`;
  s[side].board.forEach((m, i) => {
    if (!m) h += `<div class="slot empty" data-act="slot" data-i="${i}">${side === "you" ? "+" : "·"}</div>`;
    else h += `<div class="slot ${m.ready && side === "you" ? "ready" : ""} ${selected === m.uid ? "sel" : ""}"
      data-act="creature" data-i="${m.uid}">${cardHtml(m.card, { atk: m.atk, hp: m.hp, cls: "mini" })}
      ${m.shield ? '<span class="shield">🛡</span>' : ""}</div>`;
  });
  return h + "</div>";
}
export function campaignHtml(progress) {
  return `<div class="campaign">${RIVALS.map((r, i) => `
    <div class="node ${i < progress ? "done" : i === progress ? "now" : ""}" data-act="rival" data-i="${i}"
      style="--gc:${GUILDS[r.guild].color}" title="${esc(r.line)}">
      <b>${i + 1}</b><span>${esc(r.name)}</span><small>${r.title} · ${r.hp}♥</small>
    </div>${i < 8 ? '<div class="path">➜</div>' : ""}`).join("")}</div>`;
}
export function modesHtml(mode) {
  return `<div class="modes">${MODES.map((m) => `
    <button class="mode ${m.id === mode ? "on" : ""}" data-act="mode" data-i="${m.id}">
      <b>${m.name}</b><small>${m.desc}</small></button>`).join("")}</div>`;
}
export function guildsHtml(guild) {
  return `<div class="guilds">${Object.entries(GUILDS).map(([id, g]) => `
    <button class="guild ${id === guild ? "on" : ""}" data-act="guild" data-i="${id}"
      style="--gc:${g.color};--gd:${g.dark}"><b>${g.name}</b>
      <small>${esc(g.motto)}</small><small>Power: ${esc(g.power)}</small></button>`).join("")}</div>`;
}
export function relicRow(relics) {
  if (!relics.length) return "";
  return `<div class="relics">${relics.map((r) =>
    `<span class="relic" title="${esc(r.fx)}">✦ ${esc(r.name)}</span>`).join("")}</div>`;
}
export function relicChoices(list) {
  return `<div class="choices">${list.map((r) => `
    <button class="choice" data-act="relic" data-i="${r.id}"><b>✦ ${esc(r.name)}</b>
    <span>${esc(r.fx)}</span></button>`).join("")}</div>`;
}
export { RELICS };
