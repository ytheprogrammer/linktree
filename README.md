# Linka — Linktrees personalizadas

Sistema inicial de páginas de links para vender como serviço.

## Modelo comercial
- Produção e ativação: **R$ 50,00** por página.
- Manutenção: **R$ 10,00/mês** por cliente.

## Cadastrar cliente
1. Abra `profiles.js`.
2. Duplique o perfil `demo` e escolha uma chave única, como `loja-exemplo`.
3. Edite nome, descrição, foto (URL pública), cores, links, redes sociais e rodapé.
4. Publique o site. A página abre em `https://seu-dominio.com/?p=loja-exemplo`.

Cada perfil aceita `name`, `description`, `avatar`, `initials`, `accent`, `background`, `textColor`, `links`, `socials` e `footer`. Links usam `label`, `url`, `note` e `icon`.

## Deploy no Netlify
Este projeto é estático. Importe o repositório no Netlify e use `.` como diretório de publicação. O arquivo `netlify.toml` já contém uma regra SPA simples.

## Stack
HTML, CSS e JavaScript ES Modules. Sem backend ou banco de dados nesta primeira versão.

## Importante
Os perfis ficam no arquivo público `profiles.js`. Não coloque senhas ou dados privados nele. Esta versão não tem painel administrativo nem cadastro automático: para adicionar um cliente, edite o arquivo e publique novamente.

## Próximas etapas
- Painel admin protegido e cadastro por formulário.
- URLs amigáveis `/cliente`.
- Banco de dados, upload de imagens e cobrança recorrente.
