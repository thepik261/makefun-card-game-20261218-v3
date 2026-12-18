// Lantern Court Odyssey — the 72-card pool: four guilds of eighteen cards each.
// Guilds are told apart by colour AND shape, and form a counter ring:
// Ember burns Grove, Grove roots Tide, Tide douses Ember, Void eclipses all.
export const GUILDS = {
  ember: { name: "Ember ▲", shape: "▲", color: "#ff7a3c", dark: "#5a2110", beats: "grove",
    power: "Kindle: deal 2 damage to the rival hero", motto: "Burn bright, burn first" },
  tide: { name: "Tide ●", shape: "●", color: "#38b6ff", dark: "#0d3350", beats: "ember",
    power: "Surge: draw a card and gain 2 life", motto: "The ninth tide always returns" },
  grove: { name: "Grove ◆", shape: "◆", color: "#5fd35f", dark: "#173d1a", beats: "tide",
    power: "Bloom: give a friendly creature +2/+2", motto: "Roots remember every storm" },
  void: { name: "Void ★", shape: "★", color: "#b78cff", dark: "#2c1a52", beats: "ember",
    power: "Eclipse: drain 2 life from the rival hero", motto: "Stars fall where we point" },
};
export const KEYWORDS = {
  Guard: "Enemies in this lane must attack it first",
  Swift: "Can attack the turn it is played",
  Shield: "Ignores the first damage it takes",
  Drain: "Heals its hero for the damage it deals",
  Pierce: "Excess damage spills onto the rival hero",
  Echo: "When it dies, draw a card",
  Thorn: "Attackers take 2 damage back",
  Rally: "Friendly creatures get +1 attack",
};
const NAMES = {
  ember: ["Cinder Sprite","Ash Archer","Lantern Imp","Coal Hound","Ember Duelist","Flame Juggler","Magma Smith","Pyre Knight","Soot Witch","Blaze Herald","Cinder Golem","Furnace Saint","Wildfire Fox","Ashen Phoenix","Dragon Whelp","Inferno Titan","Sunforge Colossus","The First Lantern"],
  tide: ["Pond Sprite","Reef Archer","Bubble Imp","Wave Hound","Tide Duelist","Pearl Juggler","Coral Smith","Harbour Knight","Mist Witch","Storm Herald","Tidal Golem","Lighthouse Saint","Moonlit Otter","Abyssal Serpent","Leviathan Calf","Maelstrom Titan","Ninth Tide Colossus","The Drowned Bell"],
  grove: ["Acorn Sprite","Thorn Archer","Moss Imp","Briar Hound","Grove Duelist","Seed Juggler","Root Smith","Oak Knight","Fern Witch","Bloom Herald","Stonebark Golem","Grove Saint","Thicket Stag","Ancient Treant","Elder Dragonfly","Worldroot Titan","Canopy Colossus","The First Seed"],
  void: ["Star Sprite","Comet Archer","Umbral Imp","Eclipse Hound","Void Duelist","Orbit Juggler","Nebula Smith","Astral Knight","Hex Witch","Omen Herald","Meteor Golem","Void Saint","Nightmare Mare","Starfall Serpent","Gravity Whelp","Eventide Titan","Singularity Colossus","The Ninth Star"],
};
const SPELLS = {
  ember: ["Kindled Blast","Phoenix Rebirth","Meteor Call"],
  tide: ["Healing Rain","Tidal Wave","Second Tide"],
  grove: ["Wild Growth","Thorn Barrage","Ancient Bloom"],
  void: ["Soul Drain","Starfall","Time Eclipse"],
};
const KW = ["Swift","Guard","Shield","Drain","Pierce","Echo","Thorn","Rally"];
function creature(guild, i, name) {
  const cost = Math.min(9, Math.floor(i / 2) + (i % 2));
  const atk = Math.max(1, cost + ((i * 7) % 3) - 1);
  const hp = Math.max(1, cost + ((i * 5) % 3));
  const kw = i >= 2 ? [KW[i % 8]] : [];
  if (i >= 13) kw.push(KW[(i + 3) % 8]);
  const fx = ["", "On play: deal 1 damage to the rival hero", "On play: draw a card",
    "On play: heal your hero for 3", "On play: summon a 1/1 Lantern Spark",
    "On play: deal 2 damage to the strongest enemy"][i % 6];
  return { id: guild + "-" + i, guild, name, kind: "creature", cost, atk, hp, kw, fx,
    rarity: i >= 15 ? "legendary" : i >= 11 ? "epic" : i >= 6 ? "rare" : "common" };
}
function spell(guild, i, name) {
  const fx = ["Deal 4 damage to the strongest enemy creature, or the rival hero",
    "Restore 6 life to your hero and draw 2 cards",
    "Deal 3 damage to every enemy creature"][i];
  return { id: guild + "-spell-" + i, guild, name, kind: "spell", cost: 3 + i * 2,
    atk: 0, hp: 0, kw: [], fx, rarity: i === 2 ? "epic" : "rare" };
}
// 4 guilds x (15 creatures + 3 spells) = 72 distinct cards.
export const CARDS = Object.keys(GUILDS).flatMap((g) => [
  ...NAMES[g].slice(0, 15).map((n, i) => creature(g, i, n)),
  ...SPELLS[g].map((n, i) => spell(g, i, n)),
]);
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export function deckFor(guild, rng) {
  const pool = CARDS.filter((c) => c.guild === guild || c.cost <= 3);
  const deck = [];
  while (deck.length < 30) deck.push(pool[Math.floor(rng() * pool.length)].id);
  return deck;
}
export function draftChoices(rng, n = 3) {
  const out = [];
  while (out.length < n) {
    const c = CARDS[Math.floor(rng() * CARDS.length)];
    if (!out.includes(c)) out.push(c);
  }
  return out;
}
