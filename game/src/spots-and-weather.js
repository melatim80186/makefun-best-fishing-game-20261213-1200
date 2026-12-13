// spots-and-weather.js — four fishing spots, three baits, passing weather,
// and the shop catalogue. Switching spot or bait is a real trade-off, not
// a cosmetic skin: depth, species mix, bite speed and prices all change.

export const SPOTS = [
  { id: "shallows", name: "Sunny Shallows", key: "1", depthLabel: "shallow · fast bites",
    huntLabel: "hunts: Prism Ray · Manta", huntTier: 4,
    biteSpeed: 1.25, surgeBonus: 0.0, water: ["#3fa7c4", "#1d6f92"], skyTint: "#ffe9b8",
    decor: "rocks", blurb: "Small sunny fish, quick action. Far + glow at midday: the Solar Manta." },
  { id: "reedbed", name: "Reedbed", key: "2", depthLabel: "weedy · perch & eels",
    huntLabel: "hunts: Arowana · Mythic?", huntTier: 5,
    biteSpeed: 1.0, surgeBonus: 0.05, water: ["#37957f", "#17604f"], skyTint: "#e4f2c0",
    decor: "reeds", blurb: "Perch hide in the reeds; something Mythic drifts here at dusk." },
  { id: "channel", name: "Deep Channel", key: "3", depthLabel: "deep · big fighters",
    huntLabel: "hunts: Sturgeon · Crownfish", huntTier: 4,
    biteSpeed: 0.78, surgeBonus: 0.16, water: ["#2b6ea8", "#123f6e"], skyTint: "#cfe4ff",
    decor: "buoy", blurb: "Slow bites, heavy fish. The Abyssal Crownfish rules the far water." },
  { id: "lantern", name: "Lantern Pier", key: "4", depthLabel: "lamplit · rare at dusk",
    huntLabel: "hunts: Glass Koi · Mythic", huntTier: 5,
    biteSpeed: 0.9, surgeBonus: 0.10, water: ["#35618e", "#1a3355"], skyTint: "#ffd9a0",
    decor: "lanterns", blurb: "Glow-lure water. Glass Koi at dusk — and rarer still in drizzle." },
];

export const BAITS = [
  { id: "crumb", name: "Bread Crumb", key: "Q", packPrice: 6, packSize: 10,
    biteSpeed: 1.2, tierLabel: "Common–Unc.", blurb: "Cheap, fast, small fish. Commons love it." },
  { id: "worm", name: "River Worm", key: "W", packPrice: 14, packSize: 8,
    biteSpeed: 1.0, tierLabel: "Unc.–Epic", blurb: "Perch, pike, catfish — the middle tiers." },
  { id: "glow", name: "Glow Lure", key: "E", packPrice: 30, packSize: 5,
    biteSpeed: 0.85, tierLabel: "Rare–Mythic", blurb: "Pricey. Rare-and-up chase the glow." },
];

export const WEATHERS = [
  { id: "calm", name: "Calm", biteSpeed: 1.0, surgeBonus: 0.0, waveAmp: 3, blurb: "Glass water." },
  { id: "breeze", name: "Breeze", biteSpeed: 1.12, surgeBonus: 0.06, waveAmp: 6, blurb: "Fish move more." },
  { id: "drizzle", name: "Drizzle", biteSpeed: 0.92, surgeBonus: 0.12, waveAmp: 5, blurb: "Rare fish rise." },
];

export const UPGRADES = [
  { id: "rod", name: "Better Rod", maxLevel: 3, prices: [45, 90, 160],
    blurb: "Wider green zone, faster reel." },
  { id: "line", name: "Strong Line", maxLevel: 3, prices: [40, 85, 150],
    blurb: "Snap threshold rises." },
  { id: "box", name: "Bait Box", maxLevel: 3, prices: [30, 65, 120],
    blurb: "Bait packs cost less." },
  { id: "charm", name: "Lucky Charm", maxLevel: 3, prices: [55, 110, 190],
    blurb: "Rare-and-up bite much more." },
];

export function spotById(id) { return SPOTS.find((s) => s.id === id) || SPOTS[0]; }
export function baitById(id) { return BAITS.find((b) => b.id === id) || BAITS[0]; }
export function weatherById(id) { return WEATHERS.find((w) => w.id === id) || WEATHERS[0]; }
export function upgradeById(id) { return UPGRADES.find((u) => u.id === id); }

export function baitPackPrice(bait, boxLevel) {
  return Math.max(2, Math.round(bait.packPrice * (1 - boxLevel * 0.18)));
}

// The day: 06:00 dawn to 19:00 dusk. Goal is coin earnings plus, for the
// perfect day, the legendary Glass Koi.
export const DAY_START_MIN = 6 * 60;
export const DAY_END_MIN = 19 * 60;
export const COIN_GOAL = 320;

export function formatClock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function dayPhaseName(minutes) {
  if (minutes < 8 * 60) return "Dawn";
  if (minutes < 11 * 60) return "Morning";
  if (minutes < 14 * 60) return "Midday";
  if (minutes < 17 * 60) return "Afternoon";
  return "Dusk";
}
