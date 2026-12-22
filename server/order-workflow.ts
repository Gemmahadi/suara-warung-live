import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { MENU } from "../src/menu";

const itemSchema = z.object({ id: z.string(), name: z.string(), price: z.number(), qty: z.number() });
const parsedSchema = z.object({
  customer: z.string(), rawText: z.string(), items: z.array(itemSchema),
  total: z.number(), payLater: z.boolean(), note: z.string(),
});

const NUMBERS: Record<string, number> = {
  satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, selusin: 12,
};

// Step 1 (Mastra): normalize Indonesian speech text and detect "ngutang" (pay later).
const normalizeStep = createStep({
  id: "normalize-indonesian-order",
  inputSchema: z.object({ customer: z.string(), text: z.string() }),
  outputSchema: z.object({ customer: z.string(), text: z.string(), payLater: z.boolean() }),
  execute: async ({ inputData }) => {
    const text = " " + inputData.text.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ") + " ";
    const payLater = /\b(ngutang|bon|kasbon|bayar nanti|nanti bayar|catat dulu)\b/.test(text);
    return { customer: inputData.customer.trim() || "Tamu", text, payLater };
  },
});

// Step 2 (Mastra): match menu aliases with quantities written as digits or Indonesian words.
const parseItemsStep = createStep({
  id: "parse-menu-items",
  inputSchema: z.object({ customer: z.string(), text: z.string(), payLater: z.boolean() }),
  outputSchema: parsedSchema,
  execute: async ({ inputData }) => {
    let rest = inputData.text;
    const items: z.infer<typeof itemSchema>[] = [];
    const sorted = [...MENU].sort((a, b) =>
      Math.max(...b.aliases.map((x) => x.length)) - Math.max(...a.aliases.map((x) => x.length)));
    for (const item of sorted) {
      for (const alias of [...item.aliases].sort((a, b) => b.length - a.length)) {
        const num = `(\\d+|${Object.keys(NUMBERS).join("|")})`;
        const a = alias.replace(/[+]/g, "\\+");
        // Indonesian orders put quantity before ("dua kopi") or after ("kopi dua").
        // Try leading first so a trailing number is never stolen from the next item.
        const m =
          rest.match(new RegExp(`${num}\\s*(?:x|buah|porsi|gelas|bungkus)?\\s+${a}\\b`)) ||
          rest.match(new RegExp(`${a}\\s+${num}(?:\\s*(?:x|buah|porsi|gelas|bungkus))?\\b`)) ||
          rest.match(new RegExp(`${a}\\b`));
        if (m) {
          const q = m[1];
          const qty = q ? (NUMBERS[q] ?? parseInt(q, 10)) : 1;
          items.push({ id: item.id, name: item.name, price: item.price, qty: Math.min(Math.max(qty, 1), 99) });
          rest = rest.replace(m[0], " ");
          break;
        }
      }
    }
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    return {
      customer: inputData.customer,
      rawText: inputData.text.trim(),
      items, total, payLater: inputData.payLater,
      note: items.length === 0 ? "No menu item recognized — try: dua kopi, satu indomie, es teh" :
        inputData.payLater ? "Pay later — recorded in Buku Utang (debt book)" : "Pay now",
    };
  },
});

export const orderWorkflow = createWorkflow({
  id: "suara-warung-order",
  inputSchema: z.object({ customer: z.string(), text: z.string() }),
  outputSchema: parsedSchema,
}).then(normalizeStep).then(parseItemsStep).commit();
