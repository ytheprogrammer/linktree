// Duplique o perfil para adicionar clientes. Use slug único na chave.
export const profiles = {
  demo: {
    name: "Studio Aurora", description: "Beleza, cuidado e autoestima em cada detalhe.",
    avatar: "", initials: "SA", accent: "#c6a6ff", background: "#10131c", textColor: "#f7f5ff",
    links: [
      { label: "Agende seu horário", url: "https://wa.me/5500000000000", note: "Atendimento pelo WhatsApp", icon: "✦" },
      { label: "Conheça nossos serviços", url: "https://example.com", note: "Veja tudo o que fazemos", icon: "↗" },
      { label: "Instagram", url: "https://instagram.com", note: "Acompanhe nosso trabalho", icon: "◎" }
    ],
    socials: [{ label: "Instagram", url: "https://instagram.com" }, { label: "WhatsApp", url: "https://wa.me/5500000000000" }],
    footer: "Feito com carinho"
  }
};
