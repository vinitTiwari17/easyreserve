const EMOJI: Record<string, string> = {
  "North Indian": "🍛",
  "South Indian": "🥞",
  Chinese: "🥡",
  Italian: "🍝",
  Mughlai: "🍗",
  Healthy: "🥗",
  "Street Food": "🌮",
  Cafe: "☕",
  Seafood: "🦐",
  Japanese: "🍣",
  Mexican: "🌯",
  Thali: "🍽️",
  Burgers: "🍔",
  Tibetan: "🥟",
};

const GRADIENTS = [
  "from-orange-400 to-rose-500",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-500",
  "from-sky-400 to-indigo-500",
  "from-fuchsia-400 to-pink-500",
  "from-lime-400 to-green-500",
];

export const emojiFor = (cuisine: string) => EMOJI[cuisine] ?? "🍴";

export const gradientFor = (name: string) => {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return GRADIENTS[sum % GRADIENTS.length];
};

export const priceLabel = (level?: number) => "₹".repeat(level || 2);