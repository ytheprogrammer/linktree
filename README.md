# Linka — páginas de links e vitrine de afiliados

Projeto estático com páginas personalizadas, tema claro/escuro, animações e catálogo de produtos afiliados.

## Para Casa | Achadinhos
- Página pública: `/paracasa.ach` ou `/?p=paracasa`
- Painel de produtos: `/admin`
- Produtos são adicionados um por vez no painel; cada um recebe nome, preço, categoria, descrição, imagem e link de afiliado.

## Configurar a senha secreta do painel no Netlify
1. Abra o projeto **lynk3** no Netlify.
2. Vá em **Project configuration → Environment variables**.
3. Crie `ADMIN_PASSWORD` com uma senha forte, marque como **secret** e habilite o escopo **Functions** (contexto Production).
4. Faça um novo deploy para a variável ficar disponível na função.

A senha não fica no frontend nem no repositório. A função `/api/catalog` compara a senha no servidor e emite um token de sessão assinado com validade de 8 horas. A gravação dos produtos usa Netlify Blobs. O endpoint público GET retorna apenas os produtos publicados.

## Adicionar perfil de cliente
Edite `profiles.js` e duplique um objeto dentro de `profiles`, usando uma chave única. Cada perfil tem nome, descrição, links, redes sociais e cor de destaque. Não coloque segredos nesse arquivo: ele é público.

## Tecnologias
HTML, CSS, JavaScript ES Modules, Netlify Functions e Netlify Blobs.
