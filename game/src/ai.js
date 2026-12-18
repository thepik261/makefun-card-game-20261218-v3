// Rival AI: plays its best affordable cards, takes free kills, trades into
// Guard, goes face when ahead — weaker rivals misplay on purpose.
import { CARD_BY_ID } from "./cards.js";
import { playCard, attack, legalTargets, heroPower } from "./engine.js";
export function rivalTurn(s, step) {
  const skill = s.rival.skill;
  const actions = [];
  // Play cards, most expensive first, into lanes facing your creatures.
  let guard = 0;
  while (guard++ < 8) {
    const playable = s.foe.hand.map((id, i) => ({ c: CARD_BY_ID[id], i }))
      .filter(({ c }) => c.cost <= s.foe.lanterns)
      .sort((a, b) => b.c.cost - a.c.cost);
    if (!playable.length) break;
    const pick = s.rng() > skill && playable.length > 1
      ? playable[Math.floor(s.rng() * playable.length)] : playable[0];
    let slot = null;
    if (pick.c.kind === "creature") {
      const free = s.foe.board.map((m, i) => (m ? -1 : i)).filter((i) => i >= 0);
      if (!free.length) break;
      slot = free.sort((a, b) =>
        (s.you.board[Math.floor(b / 2) * 2] ? 1 : 0) -
        (s.you.board[Math.floor(a / 2) * 2] ? 1 : 0))[0];
    }
    if (playCard(s, "foe", pick.i, slot)) break;
    actions.push("play"); if (step) step();
    if (s.over) return actions;
  }
  if (s.rng() < skill) { heroPower(s, "foe"); actions.push("power"); if (step) step(); }
  for (const m of s.foe.board.filter((x) => x && x.ready)) {
    if (s.over) break;
    const { creatures, hero } = legalTargets(s, m);
    const kill = creatures.filter((t) => t.hp <= m.atk).sort((a, b) => b.atk - a.atk)[0];
    if (hero && (s.you.hp <= m.atk + 4 || s.rng() < skill)) attack(s, m, "hero");
    else if (kill) attack(s, m, kill);
    else if (creatures.length && s.rng() < skill + 0.2) attack(s, m, creatures[0]);
    else if (hero) attack(s, m, "hero");
    actions.push("attack"); if (step) step();
  }
  return actions;
}
