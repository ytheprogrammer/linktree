import { profiles } from "./profiles.js";
const app = document.querySelector("#app");
const slug = new URLSearchParams(location.search).get("p") || "demo";
const profile = profiles[slug];
function safeUrl(value) { try { const u = new URL(value); return ["http:","https:"].includes(u.protocol) ? u.href : null; } catch { return null; } }
function esc(value) { return String(value).replace(/[&<>\"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;","'":"&#39;"})[c]); }
function notFound() { app.innerHTML = `<section class="not-found"><div class="brand-mark">L</div><h1>Essa página ainda não existe</h1><p>Confira o endereço ou volte para conhecer nosso serviço.</p><a class="button primary" href="./">Conhecer o Linka</a></section>`; }
function render(data) {
  document.title = `${data.name} | Linka`;
  for (const [key,val] of Object.entries({"--accent":data.accent||"#c6a6ff","--page-bg":data.background||"#10131c","--page-text":data.textColor||"#f7f5ff"})) document.documentElement.style.setProperty(key,val);
  const image = data.avatar && safeUrl(data.avatar) ? `<img class="avatar-image" src="${safeUrl(data.avatar)}" alt="">` : `<span class="avatar-initials">${esc(data.initials||data.name.slice(0,2))}</span>`;
  const links = (data.links||[]).map(l => { const url=safeUrl(l.url); return url?`<a class="link-card" href="${url}" target="_blank" rel="noopener noreferrer"><span class="link-icon" aria-hidden="true">${esc(l.icon||"↗")}</span><span class="link-copy"><strong>${esc(l.label)}</strong>${l.note?`<small>${esc(l.note)}</small>`:""}</span><span class="link-arrow" aria-hidden="true">↗</span></a>`:""; }).join("");
  const socials=(data.socials||[]).map(s=>{const url=safeUrl(s.url);return url?`<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`:"";}).join("");
  app.innerHTML=`<section class="profile"><div class="profile-glow"></div><header class="profile-header"><div class="avatar">${image}</div><h1>${esc(data.name)}</h1><p class="bio">${esc(data.description||"")}</p></header><nav class="links" aria-label="Links de ${esc(data.name)}">${links}</nav>${socials?`<nav class="socials" aria-label="Redes sociais">${socials}</nav>`:""}<footer class="profile-footer">${esc(data.footer||"Conecte-se comigo")} <span>•</span> <a href="./" class="signature">Linka</a></footer></section>`;
}
profile ? render(profile) : notFound();
