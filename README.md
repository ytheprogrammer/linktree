# Linka — construtor de Linktrees

Sistema de páginas de links personalizadas com editor administrativo, botões prontos, biblioteca Lucide, temas claro/escuro e catálogo de produtos afiliados.

## Acessos
- Vitrine Para Casa: https://lynk3.netlify.app/paracasa.ach
- Painel administrativo: https://lynk3.netlify.app/admin
- API pública de perfil e produtos: `/api/catalog?slug=paracasa.ach`

## Painel
O painel cria, duplica, edita e exclui páginas. Para cada Linktree é possível configurar nome, usuário, biografia, foto, iniciais, cor de destaque, tema inicial, rodapé e botões.

Os botões podem ser criados a partir de modelos rápidos (loja, WhatsApp, Instagram, TikTok, YouTube, ofertas, cupons, marketplaces, e-mail, site, localização e agendamento) ou manualmente. Cada botão aceita rótulo, URL, descrição, ícone Lucide, estilo e estado ativo/inativo. O seletor de ícones usa uma única família visual, com busca.

O editor também inclui cadastro individual de produtos por página, com nome, preço, categoria, imagem, descrição e link de afiliado. A opção **Exibir catálogo na página pública** permite adicionar ou retirar a seção de produtos de cada Linktree sem apagar os itens cadastrados. As fotos de perfil e de produtos podem ser enviadas do computador diretamente ao Cloudinary pelo painel.

## Segurança
- A senha administrativa fica em `ADMIN_PASSWORD` no Netlify, marcada como secreta e com escopo Functions.
- O endpoint compara a senha no servidor, emite token HMAC com validade de 8 horas e exige esse token para carregar e salvar configurações.
- Os dados de páginas e produtos são persistidos no Netlify Blobs.
- O endpoint público GET expõe somente os dados públicos da página solicitada.
- Não coloque segredos em `profiles.js`, que é entregue ao navegador como modelo inicial.

## Endereços
Páginas públicas usam o slug configurado no painel, por exemplo `/paracasa.ach`. Rotas de uma palavra são reescritas para o aplicativo. O slug aceita letras, números, pontos e hífens.

## Integração Cloudinary
- Cloud name usado pela integração: `dmnvr0trp`.
- Crie `CLOUDINARY_API_KEY` e `CLOUDINARY_API_SECRET` nas variáveis de ambiente do Netlify, com escopo **Functions** e contexto **Production**; ambas devem ser marcadas como secretas.
- `CLOUDINARY_API_SECRET` nunca é enviado ao navegador. O upload passa por `/api/upload`, que exige uma sessão administrativa válida.
- Os arquivos aceitos são JPG, PNG, WEBP e AVIF, com limite de 4 MB. São organizados em `linka/<slug>/avatar` e `linka/<slug>/products`.
- O `CLOUDINARY_CLOUD_NAME` é opcional no Netlify porque o nome da nuvem atual está configurado como fallback no endpoint. Caso mude de nuvem, crie essa variável também.

## Desenvolvimento
O projeto é estático e usa HTML, CSS e JavaScript ES Modules. O backend usa Netlify Functions e `@netlify/blobs`. O deploy é feito pela integração GitHub → Netlify na branch `main`.

## Primeiros passos
1. Abra `/admin` e entre com a senha secreta configurada no Netlify.
2. Selecione a página Para Casa ou clique em **Nova página**.
3. Ajuste a identidade e adicione botões prontos; escolha os ícones no seletor Lucide.
4. Para cadastrar achadinhos, use a seção **Catálogo de produtos**.
5. Clique em **Salvar alterações** e depois em **Visualizar**.
\n\n## Identidade visual por página\nCada Linktree pode ter cor de destaque própria e fundo configurável: cor sólida ou degradê de duas cores, com direção horizontal, vertical ou diagonal. As opções são editadas na seção **Informações da página** e salvas junto com o perfil. O cabeçalho público não exibe a marca Linka; permanece apenas o controle de tema.\n

## Favicon automático por perfil
Cada página usa a foto de perfil cadastrada como favicon do navegador e como ícone de atalho (`apple-touch-icon`). Quando não há foto, o frontend gera um favicon SVG com as iniciais e a cor de destaque daquela página. Ao trocar a foto no painel e salvar, a próxima visita atualiza o ícone da página.


## Cores do texto e preços em reais
Cada página pode definir uma cor de texto própria (`textColor`), separada da cor de destaque (`accent`), que também colore botões, ícones e o destaque dos preços. O painel aceita preços digitados como `49,90`, `49.90` ou `R$ 49,90` e normaliza o valor para o padrão brasileiro `R$ 49,90` no cadastro e na vitrine.


### Personalização de texto e preços
- Cada página tem `textColor` para a cor do texto, independente de `accent`, que é usada para botões, ícones e destaque visual dos preços.
- O editor aceita preço digitado como `49,90`, `49.90`, `1.234,56` ou com prefixo `R$`; ele padroniza a exibição para `R$ 49,90`.


## Legibilidade automática
O padrão de texto é `textColorMode: "auto"`: o frontend estima a luminosidade da cor sólida ou do ponto médio do degradê e escolhe texto claro ou escuro. O administrador pode selecionar `custom` para definir manualmente `textColor`. Cartões de links e produtos usam tokens próprios de contraste conforme o tema claro/escuro, para que o texto continue legível mesmo quando o fundo da página for claro, escuro ou multicolorido.
