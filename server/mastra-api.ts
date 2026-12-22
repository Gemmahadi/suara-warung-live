import { createServer } from "node:http";
import { Mastra } from "@mastra/core";
import { orderWorkflow } from "./order-workflow";

// Partner evidence: Mastra instance registering the order workflow.
const mastra = new Mastra({ workflows: { orderWorkflow } });

const port = Number(process.env.PORT || 8797);
createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (req.url === "/health") { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify({ ok: true, partner: "mastra", workflow: "suara-warung-order" })); }
  if (req.method !== "POST" || req.url !== "/parse") { res.writeHead(404); return res.end("not found"); }
  let body = "";
  for await (const chunk of req) body += chunk;
  try {
    const { customer, text } = JSON.parse(body || "{}");
    const workflow = mastra.getWorkflowById("suara-warung-order");
    const run = await workflow.createRun();
    const result: any = await run.start({ inputData: { customer: String(customer || "Tamu"), text: String(text || "") } });
    const parsed = result?.result ?? result?.output ?? result;
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, engine: "mastra-workflow", parsed }));
  } catch (err: any) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
  }
}).listen(port, "127.0.0.1", () => console.log(`mastra api on ${port}`));
