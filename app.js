import { profiles } from "./profiles.js";

const app = document.querySelector("#app");
const query = new URLSearchParams(window.location.search);
const pathParts = window.location.pathname.split("/").filter(Boolean);
const pathSlug = pathParts.length ? decodeURIComponent(pathParts[pathParts.length - 1]) : "";
const slug = query.get("p") || (pathSlug && pathSlug !== "index.html" ? pathSlug : "paracasa.ach");

const ICONS = new Set([
  "house","shopping-bag","shopping-cart","store","package","tag","ticket","heart","star",
  "sparkles","sun","moon","camera","music-2","message-circle","send","mail","phone","globe","map-pin",
  "link","calendar","clock","truck","gift","external-link","arrow-up-right","badge-percent",
  "credit-card","headphones","book-open","coffee","shirt","lamp","sofa","chef-hat","leaf",
  "check-circle","play-circle","file-text","users","handshake"
]);

let currentProfileForTheme = null;

function colorLuminance(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || "")) return 1;
  const channels = hex.slice(1).match(/.{2}/g).map(part => parseInt(part, 16) / 255);
  const linear = channels.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function averageColor(first, second) {
  const a = first.slice(1).match(/.{2}/g).map(value => parseInt(value, 16));
  const b = second.slice(1).match(/.{2}/g).map(value => parseInt(value, 16));
  return "#" + a.map((value, index) => Math.round((value + b[index]) / 2).toString(16).padStart(2, "0")).join("");
}

function applyPageContrast(profile) {
  if (!profile) return;
  const root = document.documentElement;
  const valid = value => /^#[0-9a-f]{6}$/i.test(value || "");
  const first = valid(profile.background) ? profile.background : (document.documentElement.dataset.theme === "dark" ? "#151713" : "#f8f5ef");
  const second = profile.backgroundMode === "gradient" && valid(profile.background2) ? profile.background2 : first;
  const sample = first === second ? first : averageColor(first, second);
  const automaticText = colorLuminance(sample) > 0.42 ? "#25241f" : "#f7f5ee";
  const customText = profile.textColorMode === "custom" && valid(profile.textColor);
  const textColor = customText ? profile.textColor : automaticText;
  const accent = valid(profile.accent) ? profile.accent : "#d8a96b";
  const accentContrast = colorLuminance(accent) > 0.48 ? "#29231b" : "#ffffff";
  root.style.setProperty("--page-text", textColor);
  root.style.setProperty("--muted", `color-mix(in srgb, ${textColor} 68%, transparent)`);
  root.style.setProperty("--accent-contrast", accentContrast);
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}

function safeUrl(value, allowAnchor = false) {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  if (allowAnchor && /^#[a-z0-9_-]+$/i.test(raw)) return raw;
  try {
    const url = new URL(raw, window.location.origin);
    if (["http:", "https:", "mailto:", "tel:"].includes(url.protocol)) return url.href;
  } catch (_) {}
  return "";
}

function addIcon(parent, name, className) {
  const icon = make("i", className || "");
  icon.setAttribute("data-lucide", ICONS.has(name) ? name : "external-link");
  parent.appendChild(icon);
  return icon;
}

function applyTheme(theme) {
  const selected = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = selected;
  applyPageContrast(currentProfileForTheme);
  try { localStorage.setItem("linka-theme", selected); } catch (_) {}
  const button = document.querySelector("#theme-toggle");
  if (button) {
    button.replaceChildren();
    addIcon(button, selected === "dark" ? "sun" : "moon");
    button.setAttribute("aria-label", selected === "dark" ? "Ativar modo claro" : "Ativar modo escuro");
    window.lucide?.createIcons?.();
  }
}

function renderNotFound() {
  app.replaceChildren();
  const section = make("section", "not-found");
  section.append(make("div", "brand-mark", "L"));
  section.append(make("h1", "", "Essa página ainda não existe"));
  section.append(make("p", "", "Confira o endereço ou volte para conhecer nosso serviço."));
  const link = make("a", "button primary", "Conhecer o Linka");
  link.href = "/";
  section.append(link);
  app.append(section);
}

function createLinkCard(link, index) {
  const url = safeUrl(link.url, true);
  if (!url) return null;

  const anchor = make("a", "link-card reveal");
  if (["featured", "outline", "soft"].includes(link.style)) anchor.classList.add(link.style);
  anchor.style.setProperty("--delay", String(index * 65) + "ms");
  anchor.href = url;

  if (/^https?:/i.test(url)) {
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }

  const iconBox = make("span", "link-icon");
  addIcon(iconBox, link.icon);
  const copy = make("span", "link-copy");
  copy.append(make("strong", "", link.label || "Abrir link"));
  if (link.note) copy.append(make("small", "", link.note));
  const arrow = make("span", "link-arrow");
  addIcon(arrow, "arrow-up-right");

  anchor.append(iconBox, copy, arrow);
  return anchor;
}

function formatBrlPrice(value) {
  if (value === null || value === undefined || value === "") return "";
  let raw = String(value).trim().replace(/[^0-9,.-]/g, "");
  if (!raw || !/[0-9]/.test(raw)) return "";
  const comma = raw.lastIndexOf(",");
  const dot = raw.lastIndexOf(".");
  let normalized = raw;

  if (comma >= 0 && dot >= 0) {
    const decimal = comma > dot ? "," : ".";
    const grouping = decimal === "," ? /\./g : /,/g;
    normalized = raw.replace(grouping, "").replace(decimal, ".");
  } else if (comma >= 0) {
    const decimals = raw.length - comma - 1;
    normalized = decimals === 3 ? raw.replace(/,/g, "") : raw.replace(",", ".");
  } else if (dot >= 0) {
    const decimals = raw.length - dot - 1;
    normalized = decimals === 3 ? raw.replace(/\./g, "") : raw;
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount)) return "";
  return "R$ " + amount.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function createProductCard(product, index) {
  const url = safeUrl(product.affiliateUrl);
  if (!url || !/^https?:/i.test(url)) return null;

  const card = make("article", "product-card reveal");
  card.style.setProperty("--delay", String(index * 45) + "ms");

  const imageLink = make("a", "product-image");
  imageLink.href = url;
  imageLink.target = "_blank";
  imageLink.rel = "noopener noreferrer";

  const imageUrl = safeUrl(product.image);
  if (imageUrl && /^https?:/i.test(imageUrl)) {
    const image = make("img");
    image.src = imageUrl;
    image.alt = product.name || "Produto recomendado";
    image.loading = "lazy";
    imageLink.append(image);
  } else {
    addIcon(imageLink, "package");
  }

  const info = make("div", "product-info");
  info.append(make("span", "product-category", product.category || "Achadinho"));
  info.append(make("h3", "", product.name || "Produto"));
  if (product.description) info.append(make("p", "", product.description));

  const bottom = make("div", "product-bottom");
  if (product.price) bottom.append(make("strong", "product-price", formatBrlPrice(product.price)));
  const cta = make("a", "product-cta", "Ver produto");
  cta.href = url;
  cta.target = "_blank";
  cta.rel = "noopener noreferrer";
  addIcon(cta, "arrow-up-right");
  bottom.append(cta);
  info.append(bottom);

  card.append(imageLink, info);
  return card;
}

function setProfileFavicon(profile) {
  const iconUrl = safeUrl(profile.avatarUrl);
  const background = /^#[0-9a-f]{6}$/i.test(profile.accent || "") ? profile.accent : "#d8a96b";
  const initials = String(profile.initials || profile.name || "L").trim().slice(0, 2).toUpperCase() || "L";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="${background}"/><text x="32" y="42" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#29231b">${initials.replace(/[&<>"]/g, "")}</text></svg>`;
  const fallback = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  let favicon = document.querySelector('link[rel="icon"]');
  if (!favicon) {
    favicon = document.createElement("link");
    favicon.rel = "icon";
    document.head.appendChild(favicon);
  }
  favicon.type = iconUrl ? "" : "image/svg+xml";
  favicon.href = iconUrl || fallback;
  favicon.sizes = "any";

  let appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
  if (!appleIcon) {
    appleIcon = document.createElement("link");
    appleIcon.rel = "apple-touch-icon";
    document.head.appendChild(appleIcon);
  }
  appleIcon.href = iconUrl || fallback;

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = background;
}

function render(profile, products) {
  document.title = profile.name || "Minha página";
  setProfileFavicon(profile);
  const root = document.documentElement;
  root.style.setProperty("--accent", profile.accent || "#d8a96b");
  currentProfileForTheme = profile;
  const validColor = value => /^#[0-9a-f]{6}$/i.test(value || "");
  const background1 = validColor(profile.background) ? profile.background : "";
  const background2 = validColor(profile.background2) ? profile.background2 : "";
  const angle = ["90deg","135deg","180deg","225deg","270deg"].includes(profile.gradientAngle) ? profile.gradientAngle : "135deg";
  if (profile.backgroundMode === "gradient" && background1 && background2) {
    root.style.setProperty("--page-bg", `linear-gradient(${angle}, ${background1} 0%, ${background2} 100%)`);
  } else if (background1) {
    root.style.setProperty("--page-bg", background1);
  } else {
    root.style.removeProperty("--page-bg");
  }

  let savedTheme = "";
  try { savedTheme = localStorage.getItem("linka-theme") || ""; } catch (_) {}
  const theme = savedTheme || profile.theme || "light";
  document.documentElement.dataset.theme = theme;
  applyPageContrast(profile);

  app.replaceChildren();
  const shell = make("div", "site-shell");
  const topbar = make("div", "topbar");
  const themeButton = make("button", "theme-toggle");
  themeButton.id = "theme-toggle";
  themeButton.type = "button";
  themeButton.setAttribute("aria-label", "Alternar tema");
  themeButton.addEventListener("click", function () {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  topbar.append(themeButton);

  const section = make("section", "profile");
  const glow = make("div", "profile-glow");
  const header = make("header", "profile-header reveal");
  const avatar = make("div", "avatar" + (profile.avatarMark === "tiles" ? " brand-avatar" : ""));
  const avatarUrl = safeUrl(profile.avatarUrl);
  if (avatarUrl && /^https?:/i.test(avatarUrl)) {
    const image = make("img", "avatar-image");
    image.src = avatarUrl;
    image.alt = "";
    avatar.append(image);
  } else if (profile.avatarMark === "tiles") {
    const tiles = make("span", "brand-tiles");
    for (let i = 0; i < 4; i++) tiles.append(make("i"));
    avatar.append(tiles);
  } else {
    avatar.append(make("span", "avatar-initials", profile.initials || (profile.name || "L").slice(0, 2)));
  }
  const spark = make("span", "avatar-spark");
  addIcon(spark, "sparkles");
  avatar.append(spark);

  header.append(avatar);
  header.append(make("span", "eyebrow", profile.username || "PÁGINA DE LINKS"));
  header.append(make("h1", "", profile.name || "Minha página"));
  header.append(make("p", "bio", profile.description || ""));

  const links = make("nav", "links");
  links.setAttribute("aria-label", "Links principais");
  (Array.isArray(profile.links) ? profile.links : []).filter(item => item.enabled !== false && (profile.showProducts !== false || item.url !== "#products")).forEach((item, index) => {
    const card = createLinkCard(item, index);
    if (card) links.append(card);
  });

  section.append(glow, header, links);

  if (profile.showProducts !== false && products.length) {
    const productSection = make("section", "products-section");
    productSection.id = "products";
    const heading = make("div", "section-heading reveal");
    heading.append(make("span", "eyebrow", "SELEÇÃO ESPECIAL"));
    heading.append(make("h2", "", profile.productsHeading || "Achadinhos para sua casa"));
    heading.append(make("p", "", profile.productsDescription || "Produtos selecionados para facilitar seu dia a dia."));
    const grid = make("div", "products-grid");
    products.forEach((item, index) => {
      const card = createProductCard(item, index);
      if (card) grid.append(card);
    });
    productSection.append(heading, grid);
    productSection.append(make("p", "affiliate-note", "Alguns links são afiliados. Posso receber uma comissão pela compra, sem custo adicional para você."));
    section.append(productSection);
  } else if (profile.showProducts !== false) {
    const empty = make("section", "empty-products reveal");
    empty.id = "products";
    addIcon(empty, "sparkles");
    empty.append(make("h2", "", profile.emptyProductsTitle || "Novidades chegando!"));
    empty.append(make("p", "", profile.emptyProductsText || "Em breve, uma seleção especial de produtos."));
    section.append(empty);
  }

  const socials = make("nav", "socials");
  socials.setAttribute("aria-label", "Redes sociais");
  (Array.isArray(profile.socials) ? profile.socials : []).forEach(item => {
    const url = safeUrl(item.url);
    if (!url) return;
    const link = make("a");
    link.href = url;
    if (/^https?:/i.test(url)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    addIcon(link, item.icon);
    link.append(make("span", "", item.label || "Rede social"));
    socials.append(link);
  });
  if (socials.childElementCount) section.append(socials);

  const footer = make("footer", "profile-footer");
  footer.append(make("span", "", profile.footer || "Feito com carinho"));
  section.append(footer);

  shell.append(topbar, section);
  app.append(shell);

  applyTheme(theme);
  window.lucide?.createIcons?.();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
  } else {
    document.querySelectorAll(".reveal").forEach(element => element.classList.add("in-view"));
  }

  if (window.location.hash === "#products") {
    window.setTimeout(() => document.querySelector("#products")?.scrollIntoView({ behavior: "smooth" }), 120);
  }
}

async function init() {
  let profile = profiles[slug] || null;
  let products = profile && Array.isArray(profile.products) ? profile.products : [];

  try {
    const endpoint = new URL("/api/catalog", window.location.origin);
    endpoint.searchParams.set("slug", slug);
    const response = await fetch(endpoint.toString(), { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      profile = data.profile || profile;
      products = Array.isArray(data.products) ? data.products : [];
    } else if (response.status === 404) {
      profile = null;
    }
  } catch (error) {
    console.error("Não foi possível carregar o perfil remoto:", error);
  }

  if (!profile) {
    renderNotFound();
    return;
  }
  render(profile, products);
}

init();
