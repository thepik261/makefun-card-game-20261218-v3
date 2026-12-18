// Pure duel engine: three lanes, two rows a side, face-up rival hand,
// telegraphed intent, counter-ring guilds, keywords, relics, fatigue.
import { CARD_BY_ID, GUILDS, deckFor } from "./cards.js";
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
let uid = 1;
export function newDuel({ playerGuild = "ember", rival, seed = 1, relics = [], mode = "quick", drafted = null }) {
  const rng = mulberry(seed);
  const has = (n) => relics.some((r) => r.name === n);
  const mk = (guild, hp, deckIds) => ({
    guild, hp, maxHp: hp, lanterns: 1, maxLanterns: 1, fatigue: 0,
    deck: deckIds.slice(), hand: [], board: [null, null, null, null, null, null],
    powerUsed: false,
  });
  const pDeck = drafted && drafted.length ? drafted.concat(deckFor(playerGuild, rng)).slice(0, 30)
    : deckFor(playerGuild, rng);
  const s = { rng, mode, rival, relics, turn: 1, over: null, log: [], stats: { played: 0, kills: 0, damage: 0 },
    you: mk(playerGuild, 30 + (has("Brass Lantern") ? 4 : 0), pDeck),
    foe: mk(rival.guild, rival.hp, deckFor(rival.guild, rng)), selected: null, phoenixUsed: false };
  if (has("Harbour Coin")) { s.you.lanterns = 2; s.you.maxLanterns = 2; }
  for (let i = 0; i < (has("Tide Pearl") ? 5 : 4); i++) draw(s, "you", true);
  for (let i = 0; i < 5; i++) draw(s, "foe", true);
  s.log.push(rival.name + ": “" + rival.line + "”");
  return s;
}
export function draw(s, side, silent) {
  const p = s[side];
  if (!p.deck.length) { p.fatigue++; p.hp -= p.fatigue;
    if (!silent) s.log.push("Fatigue! " + (side === "you" ? "You take " : "Rival takes ") + p.fatigue);
    checkOver(s); return; }
  if (p.hand.length < 8) p.hand.push(p.deck.pop());
}
export function costOf(s, side, card) {
  let c = card.cost;
  const sigil = { ember: "Sun Sigil", tide: "Rain Sigil", grove: "Leaf Sigil", void: "Star Sigil" }[card.guild];
  if (side === "you" && s.relics.some((r) => r.name === sigil)) c = Math.max(0, c - 1);
  return c;
}
export function summon(s, side, card, slot) {
  const bonus = side === "you" && s.relics.some((r) => r.name === "Ninth Lantern") ? 1 : 0;
  const groveBonus = side === "you" && s.relics.some((r) => r.name === "Grove Acorn") ? 1 : 0;
  const m = { uid: uid++, card, atk: card.atk + bonus, hp: card.hp + bonus + groveBonus,
    maxHp: card.hp + bonus + groveBonus, ready: card.kw.includes("Swift"),
    shield: card.kw.includes("Shield"), side, slot };
  s[side].board[slot] = m;
  return m;
}
function strongest(s, side) {
  return s[side].board.filter(Boolean).sort((a, b) => b.atk + b.hp - (a.atk + a.hp))[0] || null;
}
export function playCard(s, side, handIdx, slot) {
  const p = s[side], foe = side === "you" ? "foe" : "you";
  const card = CARD_BY_ID[p.hand[handIdx]];
  if (!card || costOf(s, side, card) > p.lanterns) return "Not enough lanterns";
  if (card.kind === "creature" && (slot == null || p.board[slot])) return "Pick an empty slot";
  p.lanterns -= costOf(s, side, card);
  p.hand.splice(handIdx, 1);
  if (side === "you") s.stats.played++;
  if (card.kind === "creature") {
    const m = summon(s, side, card, slot);
    s.log.push((side === "you" ? "You play " : "Rival plays ") + card.name + " " + m.atk + "/" + m.hp);
    if (card.fx.includes("deal 1")) damageHero(s, foe, 1, side);
    if (card.fx.includes("draw a card")) draw(s, side);
    if (card.fx.includes("heal your hero")) p.hp = Math.min(p.maxHp, p.hp + 3);
    if (card.fx.includes("summon")) { const free = p.board.findIndex((x) => !x);
      if (free >= 0) summon(s, side, { ...CARD_BY_ID["ember-0"], name: "Lantern Spark", atk: 1, hp: 1, kw: ["Swift"] }, free); }
    if (card.fx.includes("strongest")) { const t = strongest(s, foe); if (t) hurt(s, t, 2); }
  } else {
    s.log.push((side === "you" ? "You cast " : "Rival casts ") + card.name);
    const boost = side === "you" && s.relics.some((r) => r.name === "Coral Crown") ? 1 : 0;
    if (card.fx.startsWith("Deal 4")) { const t = strongest(s, foe);
      if (t) hurt(s, t, 4 + boost); else damageHero(s, foe, 4 + boost, side); }
    if (card.fx.startsWith("Restore")) { p.hp = Math.min(p.maxHp, p.hp + 6); draw(s, side); draw(s, side); }
    if (card.fx.startsWith("Deal 3")) s[foe].board.filter(Boolean).forEach((m) => hurt(s, m, 3 + boost));
  }
  cleanup(s); checkOver(s);
  return null;
}
export function hurt(s, m, dmg) {
  if (m.shield && dmg > 0) { m.shield = false; s.log.push(m.card.name + "'s Shield absorbs it"); return 0; }
  m.hp -= dmg; return dmg;
}
export function damageHero(s, side, dmg, from) {
  s[side].hp -= dmg;
  if (from === "you") s.stats.damage += dmg;
  if (side === "you" && s.you.hp <= 0 && !s.phoenixUsed &&
      s.relics.some((r) => r.name === "Phoenix Feather")) {
    s.phoenixUsed = true; s.you.hp = 1; s.log.push("Phoenix Feather saves you at 1 life!");
  }
  checkOver(s);
}
export function cleanup(s) {
  for (const side of ["you", "foe"]) {
    s[side].board = s[side].board.map((m) => {
      if (m && m.hp <= 0) {
        s.log.push(m.card.name + " falls");
        if (side === "foe") s.stats.kills++;
        if (m.card.kw.includes("Echo")) { draw(s, side);
          if (side === "you" && s.relics.some((r) => r.name === "Echo Shell")) draw(s, side); }
        return null;
      } return m;
    });
  }
}
export function laneOf(slot) { return Math.floor(slot / 2); } // slots pair up per lane
export function legalTargets(s, attacker) {
  const foeSide = attacker.side === "you" ? "foe" : "you";
  const lane = laneOf(attacker.slot);
  const inLane = s[foeSide].board.filter((m) => m && laneOf(m.slot) === lane);
  const guards = inLane.filter((m) => m.card.kw.includes("Guard"));
  return { creatures: guards.length ? guards : inLane, hero: inLane.length === 0 };
}
export function attack(s, attacker, target) { // target: creature or "hero"
  const foeSide = attacker.side === "you" ? "foe" : "you";
  if (!attacker.ready || s.over) return "Not ready";
  attacker.ready = false;
  let dmg = attacker.atk;
  if (GUILDS[attacker.card.guild].beats === s[foeSide].guild) dmg += 1; // counter ring
  if (s[attacker.side].board.some((m) => m && m.card.kw.includes("Rally"))) dmg += 1;
  if (attacker.side === "you" && attacker.card.kw.includes("Swift") &&
      s.relics.some((r) => r.name === "Glass Eel")) dmg += 1;
  if (target === "hero") {
    damageHero(s, foeSide, dmg, attacker.side);
    s.log.push(attacker.card.name + " hits the hero for " + dmg);
  } else {
    const excess = Math.max(0, dmg - Math.max(0, target.hp));
    hurt(s, target, dmg);
    hurt(s, attacker, target.atk);
    if (target.card.kw.includes("Thorn")) hurt(s, attacker, 2);
    if (attacker.card.kw.includes("Pierce") && excess > 0)
      damageHero(s, foeSide, excess * (attacker.side === "you" &&
        s.relics.some((r) => r.name === "Pierce Lance") ? 2 : 1), attacker.side);
    s.log.push(attacker.card.name + " trades into " + target.card.name + " for " + dmg);
  }
  if (attacker.card.kw.includes("Drain")) {
    const heal = dmg + (attacker.side === "you" &&
      s.relics.some((r) => r.name === "Drain Chalice") ? 1 : 0);
    const p = s[attacker.side]; p.hp = Math.min(p.maxHp, p.hp + heal);
  }
  cleanup(s); checkOver(s);
  return null;
}
export function heroPower(s, side) {
  const p = s[side], foe = side === "you" ? "foe" : "you";
  const cost = side === "you" && s.relics.some((r) => r.name === "Ember Wick") ? 1 : 2;
  if (p.powerUsed || p.lanterns < cost) return "Hero power unavailable";
  p.lanterns -= cost; p.powerUsed = true;
  if (p.guild === "ember") damageHero(s, foe, 2, side);
  if (p.guild === "tide") { draw(s, side); p.hp = Math.min(p.maxHp, p.hp + 2); }
  if (p.guild === "grove") { const m = strongest(s, side); if (m) { m.atk += 2; m.hp += 2; m.maxHp += 2; } }
  if (p.guild === "void") { damageHero(s, foe, 2, side); p.hp = Math.min(p.maxHp, p.hp + 2); }
  s.log.push((side === "you" ? "Your " : "Rival ") + "hero power: " + GUILDS[p.guild].power);
  cleanup(s); checkOver(s);
  return null;
}
export function startTurn(s, side) {
  const p = s[side];
  p.maxLanterns = Math.min(10, p.maxLanterns + (side === "you" && s.turn === 1 ? 0 : 1));
  p.lanterns = p.maxLanterns; p.powerUsed = false;
  p.board.forEach((m) => { if (m) m.ready = true; });
  draw(s, side);
  if (side === "you" && s.turn % 3 === 0 && s.relics.some((r) => r.name === "Moon Dial")) draw(s, side);
}
export function checkOver(s) {
  if (s.over) return;
  if (s.foe.hp <= 0) s.over = "win";
  else if (s.you.hp <= 0) s.over = "lose";
}
export function intent(s) {
  const nextLanterns = Math.min(10, s.foe.maxLanterns + 1);
  const hand = s.foe.hand.map((id) => CARD_BY_ID[id])
    .filter((c) => c.cost <= nextLanterns)
    .sort((a, b) => b.cost - a.cost);
  const ready = s.foe.board.filter((m) => m);
  const boardDamage = ready.reduce((n, m) => n + m.atk, 0);
  // A Swift creature in the face-up hand can attack the turn it is played,
  // so count the strongest one the rival can afford next turn (with a free
  // slot to play it into) toward next turn's lethal damage.
  const swift = s.foe.board.some((m) => !m)
    ? hand.filter((c) => c.kind === "creature" && c.kw.includes("Swift"))
        .sort((a, b) => b.atk - a.atk)[0] || null
    : null;
  const swiftDamage = swift ? swift.atk : 0;
  if (boardDamage + swiftDamage >= s.you.hp) {
    if (swift && boardDamage < s.you.hp)
      return "⚠ LETHAL next turn — board " + boardDamage + " + Swift " +
        swift.name + " (" + swift.atk + ") from hand! Clear a lane or heal!";
    return "⚠ LETHAL next turn — clear a lane or heal!" +
      (swift ? " (plus Swift " + swift.name + " in hand)" : "");
  }
  if (hand[0]) return "Intent: saving for " + hand[0].name + " (" + hand[0].cost + "🏮)";
  if (ready.length) return "Intent: attack with " + ready.length + " creature(s)";
  return "Intent: rebuilding — strike now";
}
