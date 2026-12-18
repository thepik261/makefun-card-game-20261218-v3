// The court around the duel: 9 campaign rivals, 24 relics, 5 game modes.
export const RIVALS = [
  { name: "Mira of the Shallows", guild: "tide", hp: 22, skill: 0.25, title: "Harbour Greeter", line: "First duel? The tide is gentle today." },
  { name: "Kael Emberhand", guild: "ember", hp: 26, skill: 0.4, title: "Lantern Runner", line: "I lit every lamp on this pier. Try to keep up." },
  { name: "Sister Fern", guild: "grove", hp: 28, skill: 0.5, title: "Root Keeper", line: "The grove has already decided, little spark." },
  { name: "Madame Brine", guild: "tide", hp: 30, skill: 0.6, title: "Jam-Stall Tycoon", line: "My marmalade outsells your courage, dear." },
  { name: "The Ash Warden", guild: "ember", hp: 32, skill: 0.68, title: "Keeper of Coals", line: "Every ember here answers to me." },
  { name: "Omen Reader Yara", guild: "void", hp: 34, skill: 0.75, title: "Star Cartographer", line: "I have read your hand. It was face up." },
  { name: "Captain Ninth Bell", guild: "tide", hp: 36, skill: 0.82, title: "Drowned Admiral", line: "Nine bells toll. Yours is the last." },
  { name: "The Worldroot", guild: "grove", hp: 40, skill: 0.88, title: "Ancient Treant", line: "I was old when your guild was a seed." },
  { name: "The Ninth Star", guild: "void", hp: 44, skill: 0.95, title: "Final Eclipse", line: "Win, and the court lights its lanterns for you." },
];
export const RELICS = [
  ["Brass Lantern", "+4 starting life"], ["Tide Pearl", "Draw an extra opening card"],
  ["Ember Wick", "Hero power costs 1 less"], ["Grove Acorn", "Creatures enter with +0/+1"],
  ["Void Lens", "See the rival's intent in detail"], ["Harbour Coin", "Start with 1 extra lantern"],
  ["Phoenix Feather", "Survive lethal once at 1 life"], ["Coral Crown", "Spells deal +1 damage"],
  ["Thorn Circlet", "Your hero has Thorn 1"], ["Moon Dial", "Every 3rd turn, draw 2"],
  ["Star Map", "Draft choices are 4 instead of 3"], ["Iron Bell", "Guard creatures get +0/+2"],
  ["Silk Banner", "Rally also gives +0/+1"], ["Glass Eel", "Swift creatures get +1 attack"],
  ["Old Compass", "Choose your opening hand twice"], ["Sun Sigil", "Ember cards cost 1 less"],
  ["Rain Sigil", "Tide cards cost 1 less"], ["Leaf Sigil", "Grove cards cost 1 less"],
  ["Star Sigil", "Void cards cost 1 less"], ["Champion's Cup", "+2 life after every win"],
  ["Echo Shell", "Echo draws 2 cards"], ["Drain Chalice", "Drain heals +1"],
  ["Pierce Lance", "Pierce spills double"], ["Ninth Lantern", "All creatures +1/+1"],
].map(([name, fx], i) => ({ id: "relic-" + i, name, fx }));
export const MODES = [
  { id: "campaign", name: "🏮 Campaign", desc: "Climb 9 rivals, draft a relic after each win" },
  { id: "quick", name: "⚔ Quick Duel", desc: "One duel vs a rival of your choice" },
  { id: "draft", name: "🃏 Draft Arena", desc: "Pick 12 cards, then duel with your deck" },
  { id: "puzzle", name: "🧩 Lethal Puzzle", desc: "Find lethal this turn — 3 puzzles" },
  { id: "endless", name: "🌊 Endless Tide", desc: "Survive scaling waves, score your streak" },
];
export const PUZZLES = [
  { name: "Puzzle 1 — The Open Lane", hint: "Pierce spills excess onto the hero" },
  { name: "Puzzle 2 — Kindle Finish", hint: "Your hero power costs 2 lanterns" },
  { name: "Puzzle 3 — Swift Surprise", hint: "Swift creatures attack at once" },
];
