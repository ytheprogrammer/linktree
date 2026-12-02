import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { profiles as defaultProfiles } from "../../profiles.js";

const store = getStore({ name: "linka-products", consistency: "strong" });
const json = (data, status=200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
const validUrl = value => {
  if (typeof value !== "string" || !value.trim()) return "";
  try { const url = new URL(value); return ["http:","https:","mailto:","tel:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
};
const validWebUrl = value => { const url=validUrl(value); if(!url) return ""; return ["http:","https:"].includes(new URL(url).protocol) ? url : ""; };
const text = (value, max=160) => String(value ?? "").trim().slice(0,max);
function equalSecret(candidate, secret) {
  const a = Buffer.from(String(candidate || ""));
  const b = Buffer.from(String(secret || ""));
  return a.length === b.length && timingSafeEqual(a, b);
}
function sign(payload, secret) { return createHmac("sha256", secret).update(payload).digest("base64url"); }
function issueToken(secret) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000 })).toString("base64url");
  return payload + "." + sign(payload, secret);
}
function validToken(token, secret) {
  if (typeof token !== "string") return false;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return false;
  const expected = Buffer.from(sign(payload, secret)), actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}
const ICONS = new Set(["house","shopping-bag","shopping-cart","store","package","tag","ticket","heart","star","sparkles","instagram","youtube","music-2","message-circle","send","mail","phone","globe","map-pin","link","calendar","clock","truck","gift","camera","external-link","arrow-up-right","badge-percent","credit-card","headphones","book-open","coffee","shirt","lamp","sofa","chef-hat","leaf","check-circle","plus","play-circle","file-text","users","handshake","panel-top","log-out","copy","trash-2","save","eye","grip-vertical","chevron-up","chevron-down","x"]);
function cleanLinks(input) {
  if (!Array.isArray(input) || input.length > 40) throw new Error("Cada página pode ter até 40 botões.");
  return input.map((item,i) => {
    const url = text(item?.url, 1000);
    const clean = url.startsWith("#") && /^#[a-z0-9_-]+$/i.test(url) ? url : validUrl(url);
    if (!text(item?.label,80) || !clean) throw new Error("Cada botão precisa de título e URL válida (http, https, mailto, tel ou âncora interna).");
    return { id: text(item.id,80) || "link-"+i, label:text(item.label,80), url:clean, note:text(item.note,120), icon:ICONS.has(item.icon)?item.icon:"external-link", style:["standard","featured","outline","soft"].includes(item.style)?item.style:"standard", enabled:item.enabled!==false };
  });
}
function cleanProfile(slug, item) {
  if (!/^[a-z0-9][a-z0-9.-]{1,48}$/.test(slug) || slug.includes("..") || /[.-]$/.test(slug)) throw new Error("Endereço de página inválido.");
  const links=cleanLinks(item.links || []);
  const socials=(Array.isArray(item.socials)?item.socials:[]).slice(0,12).map(s=>({label:text(s.label,40),url:validUrl(s.url),icon:ICONS.has(s.icon)?s.icon:"external-link"})).filter(s=>s.label&&s.url);
  return {
    name:text(item.name,100) || "Minha página", username:text(item.username,80), description:text(item.description,300),
    initials:text(item.initials,4), avatarUrl:validWebUrl(item.avatarUrl), avatarMark:item.avatarMark==="tiles"?"tiles":"",
    accent:/^#[0-9a-f]{6}$/i.test(item.accent||"")?item.accent:"#d8a96b",
    theme:item.theme==="dark"?"dark":"light", textColorMode:item.textColorMode==="custom"?"custom":"auto", textColor:/^#[0-9a-f]{6}$/i.test(item.textColor||"")?item.textColor:"", showProducts:item.showProducts!==false, backgroundMode:item.backgroundMode==="gradient"?"gradient":"solid", background:/^#[0-9a-f]{6}$/i.test(item.background||"")?item.background:"", background2:/^#[0-9a-f]{6}$/i.test(item.background2||"")?item.background2:"", gradientAngle:["90deg","135deg","180deg","225deg","270deg"].includes(item.gradientAngle)?item.gradientAngle:"135deg",
    links, socials, footer:text(item.footer,120), products:cleanProducts(item.products||[])
  };
}
function formatPrice(value){
  if(value===null||value===undefined||value==="")return "";
  let raw=String(value).trim().replace(/[^0-9,.-]/g,"");
  if(!raw||!/[0-9]/.test(raw))return "";
  const comma=raw.lastIndexOf(","),dot=raw.lastIndexOf(".");
  let normalized=raw;
  if(comma>=0&&dot>=0){
    const decimal=comma>dot?",":".";
    const grouping=decimal===","?/\./g:/,/g;
    normalized=raw.replace(grouping,"").replace(decimal,".");
  }else if(comma>=0){
    normalized=raw.length-comma-1===3?raw.replace(/,/g,""):raw.replace(",",".");
  }else if(dot>=0){
    normalized=raw.length-dot-1===3?raw.replace(/\./g,""):raw;
  }
  const amount=Number(normalized);
  if(!Number.isFinite(amount))return "";
  return "R$ "+amount.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
}
function cleanProducts(input) {
  if (!Array.isArray(input) || input.length > 500) throw new Error("Use uma lista válida com até 500 produtos.");
  const seen=new Set();
  return input.map(item=>{
    const id=text(item?.id,80), name=text(item?.name,120), affiliateUrl=validWebUrl(item?.affiliateUrl);
    if (!/^[a-z0-9-]{1,80}$/.test(id) || seen.has(id)) throw new Error("Identificador de produto inválido ou duplicado.");
    if(!name||!affiliateUrl) throw new Error("Todo produto precisa de nome e link de afiliado http/https válido.");
    seen.add(id);
    return {id,name,price:formatPrice(item.price),category:text(item.category,50),description:text(item.description,240),image:validUrl(item.image),affiliateUrl};
  });
}
async function readData() {
  const saved=await store.get("linka-data",{type:"json",consistency:"strong"});
  const profiles={...defaultProfiles,...(saved?.profiles||{})};
  const legacy=await store.get("paracasa-catalog",{type:"json",consistency:"strong"});
  const productsByProfile={...(saved?.productsByProfile||{})};
  if(!productsByProfile["paracasa.ach"] && Array.isArray(legacy?.products)) productsByProfile["paracasa.ach"]=legacy.products;
  return {profiles,productsByProfile};
}
export default async (request) => {
  try {
    if(request.method==="GET"){
      const url=new URL(request.url), slug=url.searchParams.get("slug")||"paracasa";
      const data=await readData(), profile=data.profiles[slug];
      if(!profile) return json({error:"Página não encontrada."},404);
      const products=data.productsByProfile[slug] || profile.products || [];
      const {products:_omit,...publicProfile}=profile;
      return json({profile:publicProfile,products});
    }
    if(request.method!=="POST") return json({error:"Método não permitido."},405);
    const secret=Netlify.env.get("ADMIN_PASSWORD");
    if(!secret) return json({error:"A senha do painel ainda não foi configurada (ADMIN_PASSWORD)."},503);
    let body; try{body=await request.json();}catch{return json({error:"JSON inválido."},400);}
    if(body.action==="login"){
      if(!equalSecret(body.password,secret)) return json({error:"Senha incorreta."},401);
      return json({token:issueToken(secret)});
    }
    if(!validToken(body.token,secret)) return json({error:"Sessão inválida ou expirada. Entre novamente."},401);
    if(body.action==="load") {
      const data=await readData();
      return json({profiles:data.profiles,productsByProfile:data.productsByProfile});
    }
    if(body.action==="save") {
      if(!body.profiles || typeof body.profiles!=="object" || Array.isArray(body.profiles)) return json({error:"Configuração de páginas inválida."},400);
      const entries=Object.entries(body.profiles);
      if(!entries.length||entries.length>100) return json({error:"Cadastre entre 1 e 100 páginas."},400);
      const profiles={};
      try{for(const [slug,item] of entries) profiles[slug]=cleanProfile(slug,item);}
      catch(error){return json({error:error.message},400);}
      const productsByProfile={};
      for(const [slug,profile] of Object.entries(profiles)) productsByProfile[slug]=profile.products;
      await store.setJSON("linka-data",{profiles,productsByProfile});
      return json({ok:true,count:entries.length});
    }
    return json({error:"Ação desconhecida."},400);
  }catch(error){console.error("Linka API error",error);return json({error:"Erro interno ao acessar os dados."},500);}
};
export const config={path:"/api/catalog",method:["GET","POST"],rateLimit:{action:"rate_limit",aggregateBy:"ip",windowSize:60,windowLimit:40}};
