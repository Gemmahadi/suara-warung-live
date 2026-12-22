export type MenuItem = { id: string; name: string; price: number; emoji: string; aliases: string[] };
export const MENU: MenuItem[] = [
  { id: "kopi", name: "Kopi Tubruk", price: 5000, emoji: "☕", aliases: ["kopi tubruk", "kopi"] },
  { id: "indomie", name: "Indomie Goreng", price: 12000, emoji: "🍜", aliases: ["indomie goreng", "mie goreng", "indomie", "mie"] },
  { id: "nasi", name: "Nasi + Ayam", price: 15000, emoji: "🍗", aliases: ["nasi ayam", "nasi + ayam", "nasi"] },
  { id: "esteh", name: "Es Teh Manis", price: 4000, emoji: "🧋", aliases: ["es teh manis", "es teh", "teh"] },
  { id: "gorengan", name: "Gorengan", price: 1000, emoji: "🍤", aliases: ["gorengan", "bakwan", "tempe goreng"] },
  { id: "telur", name: "Telur Balado", price: 6000, emoji: "🥚", aliases: ["telur balado", "telor", "telur"] },
  { id: "kerupuk", name: "Kerupuk", price: 2000, emoji: "🍘", aliases: ["kerupuk", "krupuk"] },
  { id: "susu", name: "Susu Segar", price: 8000, emoji: "🥛", aliases: ["susu segar", "susu"] },
];
export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
