// Perfis públicos do Linka. Adicione novos clientes criando outra chave.
export const profiles = {
  demo: {
    name: "Studio Aurora",
    description: "Beleza, cuidado e autoestima em cada detalhe.",
    initials: "SA", accent: "#c6a6ff", background: "#10131c", textColor: "#f7f5ff",
    links: [
      { label: "Agende seu horário", url: "https://wa.me/5500000000000", note: "Atendimento pelo WhatsApp", icon: "✦" },
      { label: "Conheça nossos serviços", url: "https://example.com", note: "Veja tudo o que fazemos", icon: "↗" },
      { label: "Instagram", url: "https://instagram.com", note: "Acompanhe nosso trabalho", icon: "◎" }
    ],
    socials: [{ label: "Instagram", url: "https://instagram.com" }],
    footer: "Feito com carinho"
  },
  paracasa: {
    name: "Para Casa | Achadinhos",
    username: "@paracasa.ach",
    description: "🏡 Achadinhos para deixar sua casa incrível ✨ Decoração, organização e utilidades 🛍️ Produtos que valem a pena 👇",
    initials: "PC", avatarMark: "tiles", accent: "#d8a96b", background: "#f8f5ef", textColor: "#26251f",
    links: [
      { label: "Minha seleção de afiliados", url: "#products", note: "Achadinhos para casa escolhidos a dedo", icon: "🛍️" },
      { label: "Instagram", url: "https://www.instagram.com/paracasa.ach/", note: "Novidades, inspirações e ofertas", icon: "◎" }
    ],
    socials: [{ label: "Instagram", url: "https://www.instagram.com/paracasa.ach/" }],
    footer: "Achadinhos que deixam a casa mais gostosa"
  }
};
