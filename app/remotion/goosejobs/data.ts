// Fictional demo data — no real companies.
export type Co = { name: string; letter: string; c1: string; c2: string };

export const CO = {
  northwind: { name: "Northwind", letter: "N", c1: "#2B5BE8", c2: "#1838A8" },
  lumen: { name: "Lumen Labs", letter: "L", c1: "#F5A524", c2: "#D97706" },
  kite: { name: "Kite Analytics", letter: "K", c1: "#14B8A6", c2: "#0F766E" },
  halcyon: { name: "Halcyon", letter: "H", c1: "#8B5CF6", c2: "#6D28D9" },
  parcel: { name: "Parcel", letter: "P", c1: "#EF5A4C", c2: "#C2352A" },
  quanta: { name: "Quanta Grid", letter: "Q", c1: "#334155", c2: "#0F172A" },
  verde: { name: "Verde", letter: "V", c1: "#22A55B", c2: "#15803D" },
  atlas: { name: "Atlas Robotics", letter: "A", c1: "#EC4899", c2: "#BE185D" },
} satisfies Record<string, Co>;

export const JOBS = [
  { co: CO.northwind, title: "Senior ML Engineer", place: "Remote · EU", pay: "$165k – $210k", score: 94, posted: "2h ago", fresh: true },
  { co: CO.lumen, title: "Data Scientist, Search", place: "Paris · Hybrid", pay: "€85k – €105k", score: 88, posted: "5h ago", fresh: true },
  { co: CO.kite, title: "AI Engineer, LLM Apps", place: "Remote", pay: "$140k – $175k", score: 85, posted: "Yesterday", fresh: false },
  { co: CO.halcyon, title: "MLOps Engineer", place: "Berlin · Hybrid", pay: "€80k – €98k", score: 79, posted: "Yesterday", fresh: false },
  { co: CO.parcel, title: "Machine Learning Engineer", place: "Lisbon · On-site", pay: "€70k – €90k", score: 76, posted: "2d ago", fresh: false },
];
