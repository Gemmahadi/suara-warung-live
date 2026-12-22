import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const item = v.object({ id: v.string(), name: v.string(), price: v.number(), qty: v.number() });

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("orders").withIndex("by_created").order("desc").take(50);
  },
});

export const create = mutation({
  args: { customer: v.string(), rawText: v.string(), items: v.array(item), total: v.number(), payLater: v.boolean() },
  handler: async (ctx, args) => {
    if (args.items.length === 0) throw new Error("No items in order");
    return await ctx.db.insert("orders", { ...args, status: "new", createdAt: Date.now() });
  },
});

export const advance = mutation({
  args: { id: v.id("orders") },
  handler: async (ctx, { id }) => {
    const order = await ctx.db.get(id);
    if (!order) return;
    const next = order.status === "new" ? "cooking" : order.status === "cooking" ? "served" : "paid";
    await ctx.db.patch(id, { status: next });
  },
});

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("orders").take(1);
    if (existing.length > 0) return "already seeded";
    const now = Date.now();
    const demo = [
      { customer: "Pak Darto", rawText: "kopi satu, gorengan tiga, ngutang dulu ya", items: [
        { id: "kopi", name: "Kopi Tubruk", price: 5000, qty: 1 },
        { id: "gorengan", name: "Gorengan", price: 1000, qty: 3 }], total: 8000, payLater: true, status: "new" as const, createdAt: now - 120000 },
      { customer: "Mbak Sri", rawText: "nasi ayam satu sama es teh", items: [
        { id: "nasi", name: "Nasi + Ayam", price: 15000, qty: 1 },
        { id: "esteh", name: "Es Teh Manis", price: 4000, qty: 1 }], total: 19000, payLater: false, status: "cooking" as const, createdAt: now - 60000 },
    ];
    for (const d of demo) await ctx.db.insert("orders", d);
    return "seeded";
  },
});
