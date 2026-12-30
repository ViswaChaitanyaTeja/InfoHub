export const CURATED_QUOTES = [
  {
    id: "q-1",
    quote: "Small, consistent steps outperform occasional bursts of intensity.",
    author: "James Clear",
    category: "Focus",
  },
  {
    id: "q-2",
    quote: "Simplicity is about subtracting the obvious and adding the meaningful.",
    author: "John Maeda",
    category: "Creativity",
  },
  {
    id: "q-3",
    quote: "The obstacle in the path becomes the path. Never forget, within every obstacle is an opportunity to improve our condition.",
    author: "Marcus Aurelius",
    category: "Resilience",
  },
  {
    id: "q-4",
    quote: "Clarity comes from engagement, not thought.",
    author: "Marie Forleo",
    category: "Focus",
  },
  {
    id: "q-5",
    quote: "Well begun is half done.",
    author: "Aristotle",
    category: "Wisdom",
  },
  {
    id: "q-6",
    quote: "Good design is as little design as possible.",
    author: "Dieter Rams",
    category: "Creativity",
  },
  {
    id: "q-7",
    quote: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
    category: "Resilience",
  },
  {
    id: "q-8",
    quote: "Knowing yourself is the beginning of all wisdom.",
    author: "Aristotle",
    category: "Wisdom",
  },
  {
    id: "q-9",
    quote: "Action is the foundational key to all success.",
    author: "Pablo Picasso",
    category: "Focus",
  },
  {
    id: "q-10",
    quote: "Creativity takes courage.",
    author: "Henri Matisse",
    category: "Creativity",
  },
  {
    id: "q-11",
    quote: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    category: "Resilience",
  },
  {
    id: "q-12",
    quote: "Measure wealth not by what you have, but by what you have left when you lose all money.",
    author: "Seneca",
    category: "Wisdom",
  },
  {
    id: "q-13",
    quote: "Focus is a matter of deciding what things you are not going to do.",
    author: "John Carmack",
    category: "Focus",
  },
  {
    id: "q-14",
    quote: "Fall seven times, stand up eight.",
    author: "Japanese Proverb",
    category: "Resilience",
  },
  {
    id: "q-15",
    quote: "Details are not the details. They make the design.",
    author: "Charles Eames",
    category: "Creativity",
  },
  {
    id: "q-16",
    quote: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Will Durant",
    category: "Wisdom",
  },
  {
    id: "q-17",
    quote: "Do what you can, with what you have, where you are.",
    author: "Theodore Roosevelt",
    category: "Resilience",
  },
  {
    id: "q-18",
    quote: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
    category: "Focus",
  },
  {
    id: "q-19",
    quote: "You cannot use up creativity. The more you use, the more you have.",
    author: "Maya Angelou",
    category: "Creativity",
  },
  {
    id: "q-20",
    quote: "Quiet the mind, and the soul will speak.",
    author: "Ma Jaya Sati Bhagavati",
    category: "Wisdom",
  },
];

export function pickRandomCuratedQuote(category = "All", excludeText = "") {
  const pool =
    category && category !== "All"
      ? CURATED_QUOTES.filter((q) => q.category === category)
      : CURATED_QUOTES;
  const filtered = pool.length > 1 ? pool.filter((q) => q.quote !== excludeText) : pool;
  const choice = filtered[Math.floor(Math.random() * filtered.length)] || CURATED_QUOTES[0];
  return { ...choice, source: "curated" };
}
