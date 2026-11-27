import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const store = getStore({ name: "linka-products", consistency: "strong" });
const json = (data, status=200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
const validUrl = value => {
  if (!value) return "";
  try { const url = new URL(value); return ["http:","https:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
};
function equalSecret(candidate, secret) {
  const a = Buffer.from(String(candidate || ""));
  const b = Buffer.from(String(secret || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
function sign(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}
function issueToken(secret) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })).toString("base64url");
  return payload + "." + sign(payload, secret);
}
function validToken(token, secret) {
  if (typeof token !== "string") return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  const expected = Buffer.from(sign(payload, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); }
  catch { return false; }
}
function cleanProducts(input) {
  if (!Array.isArray(input) || input.length > 500) throw new Error("Envie uma lista válida com até 500 produtos.");
  const seen = new Set();
  return input.map(item => {
    const id = String(item?.id || "").trim();
    const name = String(item?.name || "").trim().slice(0,120);
    const affiliateUrl = validUrl(item?.affiliateUrl);
    if (!/^[a-z0-9-]{1,80}$/.test(id) || seen.has(id)) throw new Error("Identificador de produto inválido ou duplicado.");
    if (!name || !affiliateUrl) throw new Error("Todo produto precisa de nome e link de afiliado http/https válido.");
    seen.add(id);
    return {
      id, name, price: String(item.price || "").trim().slice(0,40),
      category: String(item.category || "").trim().slice(0,50),
      description: String(item.description || "").trim().slice(0,240),
      image: validUrl(item.image), affiliateUrl
    };
  });
}
export default async (request) => {
  try {
    if (request.method === "GET") {
      const catalog = await store.get("paracasa-catalog", { type: "json", consistency: "strong" });
      return json({ products: Array.isArray(catalog?.products) ? catalog.products : [] });
    }
    if (request.method !== "POST") return json({ error: "Método não permitido." }, 405);
    const secret = Netlify.env.get("ADMIN_PASSWORD");
    if (!secret) return json({ error: "A senha do painel ainda não foi configurada no Netlify (ADMIN_PASSWORD)." }, 503);
    let body;
    try { body = await request.json(); } catch { return json({ error: "JSON inválido." }, 400); }
    if (body.action === "login") {
      if (!equalSecret(body.password, secret)) return json({ error: "Senha incorreta." }, 401);
      return json({ token: issueToken(secret) });
    }
    if (body.action === "save") {
      if (!validToken(body.token, secret)) return json({ error: "Sessão inválida ou expirada. Entre novamente." }, 401);
      let products;
      try { products = cleanProducts(body.products); }
      catch (error) { return json({ error: error.message }, 400); }
      await store.setJSON("paracasa-catalog", { products });
      return json({ ok: true, count: products.length });
    }
    return json({ error: "Ação desconhecida." }, 400);
  } catch (error) {
    console.error("Catalog function error", error);
    return json({ error: "Erro interno ao acessar o catálogo." }, 500);
  }
};
export const config = {
  path: "/api/catalog",
  method: ["GET", "POST"],
  rateLimit: { action: "rate_limit", aggregateBy: "ip", windowSize: 60, windowLimit: 40 }
};
