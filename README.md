# Portfólio — Laís Lara, Technical Product Manager

Site estático no **GitHub Pages** (`https://llaislara.github.io/showcase/`), refeito
em 31/12/2026 a partir do texto e dos protótipos da Laís: layout em **quadro kanban**
(colunas de seções com cards clicáveis), filtros por tema, modal de detalhe com abas
"Visão Geral & Decisões" / "Resultados & Evidência", animações de reveal, contadores
e transições (respeitando `prefers-reduced-motion`), e currículo em PDF para download
(`curriculo-lais-lara-tpm.pdf`).

## Estrutura

```
index.html                     página do portfólio (conteúdo embutido no HTML/JS)
curriculo-lais-lara-tpm.pdf    currículo para download
content/                       conteúdo em JSON (ver nota sobre o CMS abaixo)
admin/                         painel Decap CMS (/admin)
uploads/                       imagens enviadas pelo painel
worker/oauth-proxy.js          proxy de login (Cloudflare Worker gratuito)
.nojekyll                      serve os arquivos como estão, sem processamento Jekyll
```

## Nota honesta sobre o CMS

O painel `/admin` (Decap CMS) e o login via Worker continuam instalados e funcionais,
e os arquivos em `content/` foram atualizados para refletir o conteúdo novo (cases,
publicações, trajetória e projetos). **Porém, o `index.html` atual não lê mais os
JSONs de `content/`** — o conteúdo da página está embutido no próprio HTML/JS, no
formato de quadro kanban. Na prática: editar pelo painel hoje **não altera o site
publicado**; para mudar textos, edite o `index.html` (ou peça a alteração). Reconectar
o CMS ao novo layout é um passo futuro possível.

## Instalação (já feita; referência)

1. **GitHub Pages**: Settings → Pages → *Deploy from a branch* → `main` / raiz.
2. **Worker de login**: `worker/oauth-proxy.js` publicado num Cloudflare Worker
   (plano gratuito), com os secrets `GITHUB_OAUTH_CLIENT_ID` e
   `GITHUB_OAUTH_CLIENT_SECRET`.
3. **GitHub OAuth App** "Portfolio CMS":
   - Homepage URL: `https://llaislara.github.io/showcase/`
   - Authorization callback URL: `https://portfolio-cms-auth.llaislara.workers.dev/callback`
4. **Painel**: `admin/config.yml` aponta `base_url` para o Worker acima.

Nunca compartilhe o Client Secret nem tokens: eles ficam só nos secrets do
Cloudflare. O Worker só entrega o token de login para a origem
`https://llaislara.github.io` e pede apenas o escopo `public_repo`.
