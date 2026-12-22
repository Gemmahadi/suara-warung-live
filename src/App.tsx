import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { MENU, rupiah } from "./menu";

const EXAMPLES = [
  "dua kopi, tiga gorengan, satu es teh",
  "indomie goreng satu, telur balado dua, ngutang dulu",
  "nasi ayam dua, kerupuk empat, susu satu",
];
const STATUS_LABEL: Record<string, string> = { new: "🆕 New", cooking: "🍳 Cooking", served: "✅ Served", paid: "💸 Paid" };

export default function App() {
  const orders = useQuery(api.orders.list);
  const createOrder = useMutation(api.orders.create);
  const advance = useMutation(api.orders.advance);
  const seed = useMutation(api.orders.seedDemo);
  const [customer, setCustomer] = useState("Tamu");
  const [text, setText] = useState(EXAMPLES[0]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [listening, setListening] = useState(false);
  const seeded = useRef(false);

  useEffect(() => { if (!seeded.current) { seeded.current = true; seed().catch(() => {}); } }, [seed]);

  const stats = useMemo(() => {
    const list = orders ?? [];
    return {
      open: list.filter((o) => o.status !== "paid").length,
      revenue: list.filter((o) => o.status === "paid" || !o.payLater).reduce((s, o) => s + o.total, 0),
      debt: list.filter((o) => o.payLater && o.status !== "paid").reduce((s, o) => s + o.total, 0),
    };
  }, [orders]);

  async function submit() {
    setBusy(true); setMsg("");
    try {
      const base = import.meta.env.VITE_API_BASE || "api";
      const r = await fetch(`${base}/parse`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ customer, text }) });
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || "parse failed");
      const p = data.parsed;
      if (!p.items?.length) { setMsg("⚠️ " + p.note); return; }
      await createOrder({ customer: p.customer, rawText: p.rawText, items: p.items, total: p.total, payLater: p.payLater });
      setMsg(`✅ Order masuk antrean (${data.engine}): ${p.items.map((i: any) => `${i.qty}× ${i.name}`).join(", ")} = ${rupiah(p.total)}${p.payLater ? " — masuk Buku Utang 📒" : ""}`);
    } catch (e: any) { setMsg("❌ " + String(e?.message || e)); }
    finally { setBusy(false); }
  }

  function speak() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setMsg("🎤 Browser ini tidak mendukung voice recognition — ketik saja, atau coba Chrome."); return; }
    const rec = new SR(); rec.lang = "id-ID"; rec.interimResults = false;
    rec.onresult = (e: any) => setText(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    setListening(true); rec.start();
  }

  return (
    <main>
      <header>
        <h1>🗣️ SuaraWarung <span>Live</span></h1>
        <p>Speak an order in Indonesian. A <b>Mastra workflow</b> structures it, <b>Convex</b> syncs the warung queue to every screen in realtime — including the famous <i>Buku Utang</i> (debt book).</p>
        <div className="stats">
          <div><b>{stats.open}</b><small>open orders</small></div>
          <div><b>{rupiah(stats.revenue)}</b><small>sales today</small></div>
          <div><b>{rupiah(stats.debt)}</b><small>in debt book 📒</small></div>
        </div>
      </header>

      <section className="card">
        <h2>🎙️ New voice order</h2>
        <label>Customer name<input value={customer} onChange={(e) => setCustomer(e.target.value)} /></label>
        <label>Order (Indonesian)
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="row">
          <button onClick={speak} className="ghost">{listening ? "🔴 Listening…" : "🎤 Speak (id-ID)"}</button>
          <button onClick={submit} disabled={busy} className="primary">{busy ? "Parsing…" : "Send to kitchen →"}</button>
        </div>
        <div className="examples">{EXAMPLES.map((x) => <button key={x} className="chip" onClick={() => setText(x)}>{x}</button>)}</div>
        {msg && <p className="msg">{msg}</p>}
        <div className="menu">{MENU.map((m) => <span key={m.id}>{m.emoji} {m.name} · {rupiah(m.price)}</span>)}</div>
      </section>

      <section className="card">
        <h2>📋 Live queue <small>(Convex realtime — open this page on two devices)</small></h2>
        {orders === undefined && <p>Connecting to Convex…</p>}
        {orders?.length === 0 && <p>No orders yet. Send the first one above.</p>}
        <div className="orders">
          {orders?.map((o) => (
            <article key={o._id} className={o.payLater && o.status !== "paid" ? "debt" : ""}>
              <div className="ohead"><b>{o.customer}</b><span>{STATUS_LABEL[o.status]}</span></div>
              <p className="raw">“{o.rawText}”</p>
              <ul>{o.items.map((i, k) => <li key={k}>{i.qty}× {i.name} — {rupiah(i.price * i.qty)}</li>)}</ul>
              <div className="ofoot"><b>{rupiah(o.total)}</b>{o.payLater && o.status !== "paid" && <em>📒 Buku Utang</em>}
                {o.status !== "paid" && <button onClick={() => advance({ id: o._id })}>Advance →</button>}</div>
            </article>
          ))}
        </div>
      </section>
      <footer>Built for Build Break Week 2 · Convex (realtime DB + functions) · Mastra (order workflow) · Sentry (error monitoring) · GEMMA WORKS, Indonesia 🇮🇩</footer>
    </main>
  );
}
