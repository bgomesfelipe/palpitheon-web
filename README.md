# palpitheon-web

Front do Palpitheon, o bolão do The Game Awards entre amigos. Feito com Vue 3, Vite e TypeScript, usando Pinia e Vue Router. O visual segue os menus de Dark Souls.

A API fica no repositório `palpitheon-api`.

## Rodando localmente

Requisitos: Node `^22.18` ou `>=24.12`, e a API rodando no perfil http (porta 5181).

```sh
npm install
npm run dev
```

O Vite encaminha `/api` para `http://localhost:5181`, então o cookie de login fica na mesma origem do front. Se a API estiver em outro endereço, use a variável `API_URL`:

```sh
API_URL=http://localhost:5000 npm run dev            # bash
$env:API_URL = 'http://localhost:5000'; npm run dev  # PowerShell
```

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento com hot reload |
| `npm run type-check` | checagem de tipos com `vue-tsc` |
| `npm run build` | checagem de tipos e build de produção em `dist/` |
| `npm run preview` | serve o `dist/` localmente |

## Estrutura

```
src/
  api/          cliente HTTP, endpoints, tipos e tradução dos erros da API
  stores/       login, status da votação, catálogo e UI (avisos e pop-up de confirmação)
  composables/  usePolling: atualiza a cada 30 s, pausa com a aba oculta e atualiza na hora ao voltar
  router/       rotas e regras de acesso (ranking e palpites dos outros só com a votação fechada)
  components/   cards, modal da categoria, menu, pop-up, campos e afins
  views/        telas
  styles/       tokens (cores, fontes, texturas), base e utilitários do visual
  config.ts     nome do evento e intervalo de atualização
```

## Logo, favicon e imagens

- **Logo:** por enquanto é um texto em `src/components/AppLogo.vue`. O comentário no arquivo explica como trocar pela imagem.
- **Favicon:** `public/favicon.ico` ainda é o do template.
- **Imagens dos indicados:** o catálogo aponta para `https://palpitheon.tech/img/*.webp`. Arquivos colocados em `public/img/` vão para `dist/img/` no build e são servidos nesse caminho. Quando falta imagem ou ela não carrega, o front mostra um slot vazio.

## Deploy

O `npm run build` gera os arquivos estáticos em `dist/`. O Caddyfile da API já tem, comentado, o trecho que serve o front a partir de `/srv/web`, incluindo o `try_files {path} /index.html` que as rotas do Vue Router precisam. Para ativar:

1. Monte o conteúdo do `dist/` em `/srv/web` no container do Caddy (no `docker-compose.prod.yml`).
2. Descomente o trecho no Caddyfile.
