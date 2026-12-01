import { profiles } from "./profiles.js";
const app=document.querySelector("#app");
const query=new URLSearchParams(location.search);
const pathSlug=decodeURIComponent(location.pathname.split("/").filter(Boolean).pop()||"");
const slug=query.get("p")||(pathSlug&&pathSlug!=="index.html"?pathSlug:"paracasa.ach");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;',"'":"&#39;"}[c]));
const ICONS=new Set(["house","shopping-bag","shopping-cart","store","package","tag","ticket","heart","star","sparkles","instagram","youtube","music-2","message-circle","send","mail","phone","globe","map-pin","link","calendar","clock","truck","gift","camera","external-link","arrow-up-right","badge-percent","credit-card","headphones","book-open","coffee","shirt","lamp","sofa","chef-hat","leaf","check-circle","play-circle","file-text","users","handshake"]);
const icon=name=>ICONS.has(name)?name:"external-link";
function safeUrl(value){if(!value)return null;if(String(value).startsWith("#"))return /^#[a-z0-9_-]+$/i.test(value)?value:null;try{const u=new URL(value);return ["http:","https:","mailto:","tel:"].includes(u.protocol)?u.href:null}catch{return null}}
function applyTheme(theme){document.documentElement.dataset.theme=theme;localStorage.setItem("linka-theme",theme);const b=document.querySelector("#theme-toggle");if(b){b.innerHTML=theme==="dark"?'<i data-lucide="sun"></i>':'<i data-lucide="moon"></i>';b.setAttribute("aria-label",theme==="dark"?"Ativar modo claro":"Ativar modo escuro");window.lucide?.createIcons?.()}}
function notFound(){app.innerHTML='<section class="not-found"><div class="brand-mark">L</div><h1>Essa página ainda não existe</h1><p>Confira o endereço ou volte para conhecer nosso serviço.</p><a class="button primary" href="/">Conhecer o Linka</a></section>'}
function render(data,products=[]){
  document.title=`${data.name} | Linka`;
  document.documentElement.style.setProperty("--accent",data.accent||"#d8a96b");
  const theme=localStorage.getItem("linka-theme")||data.theme||"light";
  document.documentElement.dataset.theme=theme;
  const links=(data.links||[]).filter(l=>l.enabled!==false).map((l,i)=>{
    const url=safeUrl(l.url);if(!url)return "";
    const external=!url.startsWith("#")&&!/^(mailto:|tel:)/i.test(url);
    return `<a class="link-card ${["featured","outline","soft"].includes(l.style)?l.style:""} reveal" style="--delay:${i*65}ms" href="${esc(url)}" ${external?'target="_blank" rel="noopener noreferrer"':""}><span class="link-icon"><i data-lucide="${icon(l.icon)}"></i></span><span class="link-copy"><strong>${esc(l.label)}</strong>${l.note?`<small>${esc(l.note)}</small>`:""}</span><span class="link-arrow"><i data-lucide="arrow-up-right"></i></span></a>`;
  }).join("");
  const cards=products.map((p,i)=>{
    const image=safeUrl(p.image),url=safeUrl(p.affiliateUrl);if(!url)return "";
    return `<article class="product-card reveal" style="--delay:${i*45}ms"><a class="product-image" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${image?`<img loading="lazy" src="${esc(image)}" alt="${esc(p.name)}">`:'<i data-lucide="package"></i>'}</a><div class="product-info"><span class="product-category">${esc(p.category||"Achadinho")}</span><h3>${esc(p.name)}</h3>${p.description?`<p>${esc(p.description)}</p>`:""}<div class="product-bottom">${p.price?`<strong>${esc(p.price)}</strong>`:""}<a class="product-cta" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ver produto <i data-lucide="arrow-up-right"></i></a></div></div></article>`;
  }).join("");
  const socials=(data.socials||[]).map(s=>{const url=safeUrl(s.url);return url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><i data-lucide="${icon(s.icon)}"></i><span>${esc(s.label)}</span></a>`:""}).join("");
  const avatarUrl=safeUrl(data.avatarUrl);
  const avatar=avatarUrl?`<img class="avatar-image" src="${esc(avatarUrl)}" alt="">`:data.avatarMark==="tiles"?'<span class="brand-tiles"><i></i><i></i><i></i><i></i></span>':`<span class="avatar-initials">${esc(data.initials||data.name.slice(0,2))}</span>`;
  app.innerHTML=`<div class="site-shell"><div class="topbar"><a class="wordmark" href="/" aria-label="Linka"><span class="wordmark-symbol">L</span><span>linka</span></a><button id="theme-toggle" class="theme-toggle" type="button" aria-label="Alternar tema"><i data-lucide="moon"></i></button></div><section class="profile"><div class="profile-glow"></div><header class="profile-header reveal"><div class="avatar">${avatar}<span class="avatar-spark"><i data-lucide="sparkles"></i></span></div><span class="eyebrow">${esc(data.username||"PÁGINA DE LINKS")}</span><h1>${esc(data.name)}</h1><p class="bio">${esc(data.description||"")}</p></header><nav class="links" aria-label="Links principais">${links}</nav>${products.length?`<section id="products" class="products-section"><div class="section-heading reveal"><span class="eyebrow">SELEÇÃO ESPECIAL</span><h2>${esc(data.productsHeading||"Achadinhos para sua casa")}</h2><p>${esc(data.productsDescription||"Produtos selecionados para facilitar seu dia a dia.")}</p></div><div class="products-grid">${cards}</div><p class="affiliate-note">Alguns links são afiliados. Posso receber uma comissão pela compra, sem custo adicional para você.</p></section>`:`<section id="products" class="empty-products reveal"><i data-lucide="sparkles"></i><h2>${esc(data.emptyProductsTitle||"Novidades chegando!")}</h2><p>${esc(data.emptyProductsText||"Em breve, uma seleção especial de produtos.")}</p></section>`}${socials?`<nav class="socials" aria-label="Redes sociais">${socials}</nav>`:""}<footer class="profile-footer"><span>${esc(data.footer||"Feito com carinho")}</span><span class="footer-divider">•</span><a href="/" class="signature">feito no Linka</a></footer></section></div>`;
  document.querySelector("#theme-toggle").addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
  window.lucide?.createIcons?.();
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in-view");observer.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
  if(location.hash==="#products")setTimeout(()=>document.querySelector("#products")?.scrollIntoView({behavior:"smooth"}),120);
}
async function init(){
  let profile=profiles[slug],products=profile?.products||[];
  try{
    const response=await fetch(`/api/catalog?slug=${encodeURIComponent(slug)}`,{cache:"no-store"});
    if(response.ok){const payload=await response.json();profile=payload.profile||profile;products=payload.products||[]}
    else if(response.status===404)profile=null;
  }catch{}
  if(!profile){notFound();return}
  render(profile,products);
}
init();
