import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  orders: defineTable({
    customer: v.string(),
    rawText: v.string(),
    items: v.array(v.object({ id: v.string(), name: v.string(), price: v.number(), qty: v.number() })),
    total: v.number(),
    payLater: v.boolean(),
    status: v.union(v.literal("new"), v.literal("cooking"), v.literal("served"), v.literal("paid")),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),
});
