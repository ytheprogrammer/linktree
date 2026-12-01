import { createHmac, timingSafeEqual } from "node:crypto";

const CLOUD_NAME = Netlify.env.get("CLOUDINARY_CLOUD_NAME") || "dmnvr0trp";
const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "cache-control": "no-store" } });

function makeSignature(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function validSession(token, password) {
  if (typeof token !== "string" || !password) return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;

  const expected = Buffer.from(makeSignature(payload, password));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString());
    return Number(session.exp) > Date.now();
  } catch {
    return false;
  }
}

function cleanSlug(value) {
  const slug = String(value || "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9.-]{1,48}$/.test(slug) || slug.includes("..") || /[.-]$/.test(slug)) {
    return "";
  }
  return slug;
}

export default async function upload(request) {
  try {
    if (request.method !== "POST") return json({ error: "Método não permitido." }, 405);

    const password = Netlify.env.get("ADMIN_PASSWORD");
    const apiKey = Netlify.env.get("CLOUDINARY_API_KEY");
    const apiSecret = Netlify.env.get("CLOUDINARY_API_SECRET");

    if (!password) return json({ error: "A senha administrativa não está configurada." }, 503);
    if (!apiKey || !apiSecret) {
      return json({
        error: "Falta configurar CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET nas variáveis do Netlify."
      }, 503);
    }

    const form = await request.formData();
    if (!validSession(form.get("token"), password)) {
      return json({ error: "Sessão inválida ou expirada. Entre novamente no painel." }, 401);
    }

    const file = form.get("file");
    const slug = cleanSlug(form.get("slug"));
    const purpose = form.get("purpose");

    if (!slug) return json({ error: "Endereço de página inválido." }, 400);
    if (!["avatar", "products"].includes(purpose)) return json({ error: "Tipo de imagem não permitido." }, 400);
    if (!file || typeof file.arrayBuffer !== "function") return json({ error: "Selecione uma imagem." }, 400);
    if (file.size < 1 || file.size > 4 * 1024 * 1024) {
      return json({ error: "A imagem deve ter no máximo 4 MB." }, 413);
    }

    const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
    if (!allowed.has(file.type)) {
      return json({ error: "Formato não permitido. Use JPG, PNG, WEBP ou AVIF." }, 415);
    }

    const folder = `linka/${slug}/${purpose}`;
    const cloudForm = new FormData();
    cloudForm.set("file", file, file.name || "linka-image");
    cloudForm.set("folder", folder);

    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
    const cloudResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        headers: { authorization: `Basic ${auth}` },
        body: cloudForm
      }
    );

    const result = await cloudResponse.json().catch(() => ({}));
    if (!cloudResponse.ok) {
      console.error("Cloudinary upload rejected", cloudResponse.status, result?.error?.message || "unknown error");
      const message = cloudResponse.status === 401
        ? "Cloudinary não aceitou as credenciais. Confira API Key e API Secret."
        : "O Cloudinary não conseguiu receber a imagem. Confira as credenciais e tente novamente.";
      return json({ error: message }, 502);
    }

    if (!result.secure_url || !result.public_id) {
      return json({ error: "O Cloudinary não retornou o endereço da imagem." }, 502);
    }

    return json({
      ok: true,
      secure_url: result.secure_url,
      public_id: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format
    });
  } catch (error) {
    console.error("Linka Cloudinary upload error", error);
    return json({ error: "Erro inesperado ao enviar a imagem." }, 500);
  }
}

export const config = {
  path: "/api/upload",
  method: ["POST"],
  rateLimit: { action: "rate_limit", aggregateBy: "ip", windowSize: 60, windowLimit: 15 }
};
