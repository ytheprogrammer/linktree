import { profiles } from "./profiles.js";
const app = document.querySelector("#app");
const slug = new URLSearchParams(location.search).get("p") || "paracasa";
const profile = profiles[slug];
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function safeUrl(value) {
  if (!value) return null;
  if (String(value).startsWith("#")) return String(value);
  try { const url = new URL(value); return ["http:","https:"].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("linka-theme", theme);
  const button = document.querySelector("#theme-toggle");
  if (button) { button.textContent = theme === "dark" ? "☼" : "☾"; button.setAttribute("aria-label", theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"); }
}
function renderNotFound() {
  app.innerHTML = `<section class="not-found"><div class="brand-mark">L</div><h1>Essa página ainda não existe</h1><p>Confira o endereço ou volte para conhecer nosso serviço.</p><a class="button primary" href="./">Conhecer o Linka</a></section>`;
}
function render(data, products = []) {
  document.title = `${data.name} | Linka`;
  document.documentElement.style.setProperty("--accent",data.accent||"#d8a96b");
  const theme = localStorage.getItem("linka-theme") || "light";
  document.documentElement.dataset.theme = theme;
  const links = (data.links||[]).map((link,i) => {
    const url=safeUrl(link.url); if(!url) return "";
    return `<a class="link-card reveal" style="--delay:${i*70}ms" href="${esc(url)}" ${url.startsWith("#")?"":"target=\"_blank\" rel=\"noopener noreferrer\""}><span class="link-icon" aria-hidden="true">${esc(link.icon||"↗")}</span><span class="link-copy"><strong>${esc(link.label)}</strong>${link.note?`<small>${esc(link.note)}</small>`:""}</span><span class="link-arrow" aria-hidden="true">↗</span></a>`;
  }).join("");
  const productCards = products.map((product,i) => {
    const image=safeUrl(product.image), link=safeUrl(product.affiliateUrl);
    if(!link) return "";
    return `<article class="product-card reveal" style="--delay:${i*55}ms"><a class="product-image" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${image?`<img loading="lazy" src="${esc(image)}" alt="${esc(product.name)}">`:`<span class="product-placeholder">✧</span>`}</a><div class="product-info"><span class="product-category">${esc(product.category||"Achadinho")}</span><h3>${esc(product.name)}</h3>${product.description?`<p>${esc(product.description)}</p>`:""}<div class="product-bottom">${product.price?`<strong>${esc(product.price)}</strong>`:""}<a class="product-cta" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Ver produto <span>↗</span></a></div></div></article>`;
  }).join("");
  const socials=(data.socials||[]).map(s=>{const url=safeUrl(s.url);return url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`:"";}).join("");
  app.innerHTML=`<div class="site-shell"><div class="topbar"><a class="wordmark" href="./" aria-label="Linka"><span class="wordmark-symbol">L</span><span>linka</span></a><button id="theme-toggle" class="theme-toggle" type="button" aria-label="Alternar tema">☾</button></div><section class="profile"><div class="profile-glow"></div><header class="profile-header reveal"><div class="avatar ${data.avatarMark==="tiles"?"brand-avatar":""}">${data.avatarMark==="tiles"?'<span class="brand-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>':`<span class="avatar-initials">${esc(data.initials||data.name.slice(0,2))}</span>`}<span class="avatar-spark">✦</span></div><span class="eyebrow">${esc(data.username||"PÁGINA DE LINKS")}</span><h1>${esc(data.name)}</h1><p class="bio">${esc(data.description||"")}</p></header><nav class="links" aria-label="Links principais">${links}</nav>${products.length?`<section id="products" class="products-section"><div class="section-heading reveal"><span class="eyebrow">SELEÇÃO ESPECIAL</span><h2>Achadinhos para sua casa</h2><p>Produtos que encontrei e achei que valem a pena compartilhar.</p></div><div class="products-grid">${productCards}</div><p class="affiliate-note">Alguns links são afiliados. Posso receber uma comissão pela compra, sem custo adicional para você.</p></section>`:`<section id="products" class="empty-products reveal"><span class="empty-icon">✧</span><h2>Achadinhos chegando!</h2><p>Estou selecionando produtos especiais para deixar sua casa mais bonita e prática. Volte em breve!</p></section>`}${socials?`<nav class="socials" aria-label="Redes sociais">${socials}</nav>`:""}<footer class="profile-footer"><span>${esc(data.footer||"Feito com carinho")}</span><span class="footer-divider">•</span><a href="./" class="signature">feito no Linka</a></footer></section></div>`;
  const button=document.querySelector("#theme-toggle");
  button.addEventListener("click",()=>applyTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
  applyTheme(theme);
  if(location.hash==="#products") setTimeout(()=>document.querySelector("#products")?.scrollIntoView({behavior:"smooth"}),100);
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target);}}),{threshold:.08});
  document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
}
async function loadProducts() {
  try { const response=await fetch("/api/catalog"); if(!response.ok) return []; const data=await response.json(); return Array.isArray(data.products)?data.products:[]; }
  catch { return []; }
}
if (!profile) renderNotFound();
else loadProducts().then(products=>render(profile,slug==="paracasa"?products:[]));
