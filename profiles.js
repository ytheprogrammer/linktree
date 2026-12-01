// Modelos iniciais. As alterações feitas no painel são salvas no Netlify Blobs.
export const profiles = {
  demo: {
    name: "Studio Aurora", username: "@studioaurora",
    description: "Beleza, cuidado e autoestima em cada detalhe.",
    initials: "SA", accent: "#b99be8", theme: "dark",
    links: [
      { id:"agendar", label:"Agende seu horário", url:"https://wa.me/5500000000000", note:"Atendimento pelo WhatsApp", icon:"message-circle", style:"featured", enabled:true },
      { id:"servicos", label:"Conheça nossos serviços", url:"https://example.com", note:"Veja tudo o que fazemos", icon:"sparkles", style:"standard", enabled:true },
      { id:"instagram", label:"Instagram", url:"https://instagram.com", note:"Acompanhe nosso trabalho", icon:"instagram", style:"standard", enabled:true }
    ],
    socials: [{label:"Instagram",url:"https://instagram.com",icon:"instagram"}],
    products:[], footer:"Feito com carinho"
  },
  paracasa: {
    name: "Para Casa | Achadinhos", username: "@paracasa.ach",
    description: "🏡 Achadinhos para deixar sua casa incrível. Decoração, organização e utilidades. Produtos que valem a pena!",
    initials: "PC", avatarMark: "tiles", accent: "#d8a96b", theme: "light",
    links: [
      { id:"loja", label:"Minha loja de afiliados", url:"#products", note:"Todos os produtos que recomendo", icon:"shopping-bag", style:"featured", enabled:true },
      { id:"instagram", label:"Instagram", url:"https://www.instagram.com/paracasa.ach/", note:"Novidades, inspirações e ofertas", icon:"instagram", style:"standard", enabled:true }
    ],
    socials: [{label:"Instagram",url:"https://www.instagram.com/paracasa.ach/",icon:"instagram"}],
    products:[], footer:"Achadinhos que deixam a casa mais gostosa"
  }
};
